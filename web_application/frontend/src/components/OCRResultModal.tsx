import React from 'react';
import { FileText, Volume2, X, RotateCcw, Tag } from 'lucide-react';
import type { OCRResult } from '../types/accessibility';

interface Props {
  isOpen: boolean;
  ocrResult: OCRResult | null;
  isLoading: boolean;
  onClose: () => void;
  onReadAloud: () => void;
  onScanAgain: () => void;
}

export const OCRResultModal: React.FC<Props> = ({
  isOpen,
  ocrResult,
  isLoading,
  onClose,
  onReadAloud,
  onScanAgain
}) => {
  if (!isOpen) return null;

  return (
    <div className="accessible-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="ocr-title">
      <div className="accessible-modal-card">
        <div className="modal-header">
          <div className="title-row">
            <FileText size={28} className="title-icon" aria-hidden="true" />
            <h2 id="ocr-title">Text & Document Reader</h2>
          </div>
          <button className="close-modal-btn" onClick={onClose} aria-label="Close text reader">
            <X size={24} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-body">
          {isLoading ? (
            <div className="ocr-loading-box" role="status">
              <span className="spinner" />
              <p>Extracting text from camera frame using OCR...</p>
            </div>
          ) : ocrResult && ocrResult.cleanText ? (
            <div className="ocr-content-box">
              {ocrResult.detectedType && ocrResult.detectedType !== 'generic' && (
                <div className="ocr-type-badge">
                  <Tag size={14} />
                  <span>Detected: {ocrResult.detectedType.toUpperCase()}</span>
                </div>
              )}
              <div className="ocr-text-area" tabIndex={0} aria-label="Detected text content">
                {ocrResult.blocks.map((block, idx) => (
                  <p key={idx} className="ocr-block-line">{block}</p>
                ))}
              </div>
            </div>
          ) : (
            <div className="ocr-empty-box">
              <p>No readable text detected in current frame.</p>
              <small>Ensure the text is well-lit and held steady in front of camera.</small>
            </div>
          )}
        </div>

        <div className="modal-footer">
          {ocrResult && ocrResult.cleanText && (
            <button className="primary-action-btn" onClick={onReadAloud} aria-label="Read detected text aloud">
              <Volume2 size={20} />
              <span>Read Aloud</span>
            </button>
          )}
          <button className="secondary-action-btn" onClick={onScanAgain} aria-label="Scan camera again">
            <RotateCcw size={18} />
            <span>Scan Again</span>
          </button>
        </div>
      </div>
    </div>
  );
};
