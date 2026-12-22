import type { ReactNode } from 'react'

export default function Sheet({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  return (
    <div className="backdrop" onClick={onClose}>
      <div className="modal" role="dialog" onClick={(e) => e.stopPropagation()}>
        <i className="grab" />
        {children}
      </div>
    </div>
  )
}
