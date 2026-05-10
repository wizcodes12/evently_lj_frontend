import React from 'react';

export default function DummyPaymentModal({ open, onClose, onSuccess }){
  if (!open) return null;
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 className="text-xl font-bold">Organizer Signup — Confirm Payment</h3>
        <p className="mt-2 text-slate-600">This simulates a ₹500 payment. No real gateway is used.</p>
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 rounded border">Cancel</button>
          <button onClick={() => { onSuccess(); }} className="px-4 py-2 bg-green-600 text-white rounded">Confirm Payment (₹500)</button>
        </div>
      </div>
    </div>
  );
}
