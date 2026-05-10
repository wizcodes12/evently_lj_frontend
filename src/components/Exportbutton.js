import React, { useState } from 'react';
import { Download, FileSpreadsheet, FileText, Loader2, ChevronDown } from 'lucide-react';

/**
 * ExportButton — drop-in export widget for Admin & Organizer dashboards.
 *
 * Usage:
 *   <ExportButton />
 *
 * The component reads REACT_APP_API_URL from env and uses `credentials: 'include'`
 * so the auth cookie is automatically attached.
 */
export default function ExportButton() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(null); // 'pdf' | 'excel' | null

  const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';

  async function doExport(type) {
    setLoading(type);
    setOpen(false);
    try {
      const res = await fetch(`${apiUrl}/api/export/${type}`, {
        method: 'GET',
        credentials: 'include',
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || `Export failed (${res.status})`);
      }

      const blob = await res.blob();
      const ext  = type === 'pdf' ? 'pdf' : 'xlsx';
      const mime = type === 'pdf'
        ? 'application/pdf'
        : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

      const url  = URL.createObjectURL(new Blob([blob], { type: mime }));
      const link = document.createElement('a');
      link.href     = url;
      link.download = `evently-ai-export-${Date.now()}.${ext}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert('Export error: ' + err.message);
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="relative inline-block">
      {/* Main button */}
      <button
        onClick={() => setOpen(o => !o)}
        disabled={!!loading}
        className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 
                   text-white rounded-lg hover:shadow-lg hover:from-indigo-700 hover:to-purple-700 
                   transition-all font-medium disabled:opacity-60 disabled:cursor-not-allowed select-none"
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Download className="w-4 h-4" />
        )}
        <span>{loading ? (loading === 'pdf' ? 'Exporting PDF…' : 'Exporting Excel…') : 'Export Data'}</span>
        {!loading && <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />}
      </button>

      {/* Dropdown */}
      {open && !loading && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />

          <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-gray-900 rounded-xl shadow-xl 
                          border border-gray-200 dark:border-gray-700 z-20 overflow-hidden">
            {/* Header */}
            <div className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600">
              <p className="text-xs font-bold text-white tracking-wide">EVENTLY AI</p>
              <p className="text-[10px] text-indigo-200">Choose export format</p>
            </div>

            {/* Excel option */}
            <button
              onClick={() => doExport('excel')}
              className="flex items-center gap-3 w-full px-4 py-3 text-left 
                         hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors group"
            >
              <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg group-hover:bg-green-200 dark:group-hover:bg-green-900/50 transition-colors">
                <FileSpreadsheet className="w-4 h-4 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">Excel (.xlsx)</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Multi-sheet workbook</p>
              </div>
            </button>

            <div className="mx-4 border-t border-gray-100 dark:border-gray-800" />

            {/* PDF option */}
            <button
              onClick={() => doExport('pdf')}
              className="flex items-center gap-3 w-full px-4 py-3 text-left 
                         hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors group"
            >
              <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg group-hover:bg-red-200 dark:group-hover:bg-red-900/50 transition-colors">
                <FileText className="w-4 h-4 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">PDF Report</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Formatted A4 document</p>
              </div>
            </button>
          </div>
        </>
      )}
    </div>
  );
}