import "./parts.css"

export function ArchiveDialog() {
  return (
    <div className="part-dialog">
      <div className="part-dialog-title">Archive Website redesign?</div>
      <div className="part-dialog-text">Your team can restore it later.</div>
      <div className="part-dialog-actions">
        <span>Cancel</span>
        <span>Archive</span>
      </div>
    </div>
  )
}
