import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { parse } from "csv-parse/sync";

type CsvRow = {
  date: string;
  asin?: string;
  sku?: string;
  units: string;
  item_price: string;
  shipping?: string;
  tax?: string;
  fees?: string;
  returns?: string;
};

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const reportType = (formData.get("reportType") as string) ?? "orders";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File is required" }, { status: 400 });
    }

    if (reportType !== "orders") {
      return NextResponse.json({ error: "Only 'orders' report type is supported in the MVP" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const text = Buffer.from(bytes).toString("utf8");

    const records = parse(text, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    }) as CsvRow[];

    if (!records.length) {
      return NextResponse.json({ error: "CSV appears to be empty" }, { status: 400 });
    }

    const groupedByDate = new Map<
      string,
      {
        revenue: number;
        fees: number;
        units: number;
        returns: number;
      }
    >();

    const todayUser = await prisma.user.upsert({
      where: { email: "demo@example.com" },
      update: {},
      create: { email: "demo@example.com" },
    });

    let insertedOrders = 0;

    for (const row of records) {
      const dateKey = row.date;
      if (!dateKey) continue;

      const units = Number(row.units || 0);
      const itemPrice = Number(row.item_price || 0);
      const shipping = Number(row.shipping || 0);
      const tax = Number(row.tax || 0);
      const fees = Number(row.fees || 0);
      const returns = Number(row.returns || 0);

      const totalRevenue = units * itemPrice + shipping + tax - returns;
      const profit = totalRevenue - fees;

      const bucket =
        groupedByDate.get(dateKey) ??
        {
          revenue: 0,
          fees: 0,
          units: 0,
          returns: 0,
        };

      bucket.revenue += totalRevenue;
      bucket.fees += fees;
      bucket.units += units;
      bucket.returns += returns;

      groupedByDate.set(dateKey, bucket);

      await prisma.order.create({
        data: {
          amazonOrderId: `${dateKey}-${Math.random().toString(36).slice(2, 8)}`,
          orderDate: new Date(dateKey),
          units,
          itemPrice,
          shipping,
          tax,
          totalRevenue,
        },
      });
      insertedOrders += 1;
    }

    let updatedDays = 0;

    for (const [dateKey, bucket] of groupedByDate.entries()) {
      const date = new Date(dateKey);
      const totalRevenue = bucket.revenue;
      const totalFees = bucket.fees;
      const totalProfit = totalRevenue - totalFees;
      const unitsSold = bucket.units;
      const returnsCount = bucket.returns;

      await prisma.dailySummary.upsert({
        where: { date },
        update: {
          totalRevenue,
          totalFees,
          totalProfit,
          unitsSold,
          returnsCount,
        },
        create: {
          date,
          totalRevenue,
          totalFees,
          totalProfit,
          unitsSold,
          returnsCount,
        },
      });

      updatedDays += 1;
    }

    await prisma.upload.create({
      data: {
        userId: todayUser.id,
        filename: file.name,
        reportType,
      },
    });

    return NextResponse.json({
      ok: true,
      insertedOrders,
      updatedDays,
    });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ error: "Failed to process CSV" }, { status: 500 });
  }
}
