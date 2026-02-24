"use client";

import { useState, FormEvent } from "react";

export default function UploadPage() {
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fileInput = form.elements.namedItem("file") as HTMLInputElement | null;
    const reportTypeSelect = form.elements.namedItem("reportType") as HTMLSelectElement | null;

    if (!fileInput?.files?.[0]) {
      setStatus("Please choose a CSV file.");
      return;
    }

    const data = new FormData();
    data.append("file", fileInput.files[0]);
    data.append("reportType", reportTypeSelect?.value ?? "orders");

    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: data,
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error ?? "Upload failed");
      }
      setStatus(`Imported ${json.insertedOrders ?? 0} orders and updated ${json.updatedDays ?? 0} days.`);
      form.reset();
    } catch (err: any) {
      setStatus(err.message ?? "Upload failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="max-w-xl space-y-6">
      <section>
        <h2 className="mb-2 text-xl font-semibold text-slate-100">Upload CSV report</h2>
        <p className="text-sm text-slate-400">
          MVP expects an orders-like CSV with columns:{" "}
          <code className="rounded bg-slate-800 px-1 py-0.5 text-xs">
            date, asin, sku, units, item_price, shipping, tax, fees, returns
          </code>
          .
        </p>
      </section>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/50 p-4">
        <div className="space-y-1 text-sm">
          <label className="block text-slate-200" htmlFor="file">
            CSV file
          </label>
          <input
            id="file"
            name="file"
            type="file"
            accept=".csv,text/csv"
            className="block w-full text-xs text-slate-200 file:mr-4 file:rounded-md file:border-0 file:bg-indigo-600 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-white hover:file:bg-indigo-500"
          />
        </div>

        <div className="space-y-1 text-sm">
          <label className="block text-slate-200" htmlFor="reportType">
            Report type
          </label>
          <select
            id="reportType"
            name="reportType"
            className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none focus:border-indigo-500"
            defaultValue="orders"
          >
            <option value="orders">Orders (MVP)</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-indigo-700/60"
        >
          {loading ? "Uploading..." : "Upload and import"}
        </button>

        {status && (
          <p className="text-xs text-slate-300">
            {status}
          </p>
        )}
      </form>
    </main>
  );
}
