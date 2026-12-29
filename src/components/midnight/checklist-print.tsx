"use client";
export function ChecklistPrint() {
  return (
    <div className="at-actions">
      <button type="button" className="at-pill at-primary checklist-print" onClick={() => window.print()}>
        Print or save as PDF
      </button>
    </div>
  );
}
