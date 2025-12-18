import React, { useEffect } from 'react'
import { XIcon } from './icons/Icons'
import '../styles/KeyboardShortcutsModal.css'

function KeyboardShortcutsModal({ isOpen, onClose }) {
  useEffect(() => {
    if (isOpen) {
      const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
          onClose()
        }
      }
      document.addEventListener('keydown', handleKeyDown)
      return () => document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const shortcuts = [
    {
      category: 'General',
      items: [
        { key: '?', description: 'Show keyboard shortcuts' },
        { key: 'Esc', description: 'Close modals/dialogs' },
        { key: 'Ctrl + S', description: 'Save form (where applicable)' },
        { key: 'Ctrl + /', description: 'Focus search' },
      ]
    },
    {
      category: 'Navigation',
      items: [
        { key: 'Tab', description: 'Navigate to next element' },
        { key: 'Shift + Tab', description: 'Navigate to previous element' },
        { key: 'Enter', description: 'Activate button/link' },
      ]
    },
    {
      category: 'Forms',
      items: [
        { key: 'Enter', description: 'Submit form' },
        { key: 'Esc', description: 'Cancel/close form' },
      ]
    }
  ]

  return (
    <div 
      className="keyboard-shortcuts-overlay" 
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-title"
    >
      <div className="keyboard-shortcuts-modal">
        <div className="keyboard-shortcuts-header">
          <h2 id="shortcuts-title">Keyboard Shortcuts</h2>
          <button
            className="btn-ghost btn-sm"
            onClick={onClose}
            aria-label="Close"
          >
            <XIcon size={20} />
          </button>
        </div>
        <div className="keyboard-shortcuts-content">
          {shortcuts.map((category, idx) => (
            <div key={idx} className="shortcuts-category">
              <h3 className="shortcuts-category-title">{category.category}</h3>
              <div className="shortcuts-list">
                {category.items.map((item, itemIdx) => (
                  <div key={itemIdx} className="shortcut-item">
                    <div className="shortcut-keys">
                      {item.key.split(' + ').map((key, keyIdx) => (
                        <React.Fragment key={keyIdx}>
                          <kbd className="shortcut-key">{key}</kbd>
                          {keyIdx < item.key.split(' + ').length - 1 && (
                            <span className="shortcut-separator">+</span>
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                    <span className="shortcut-description">{item.description}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="keyboard-shortcuts-footer">
          <button className="btn btn-primary" onClick={onClose}>
            Got it
          </button>
        </div>
      </div>
    </div>
  )
}

export default KeyboardShortcutsModal
