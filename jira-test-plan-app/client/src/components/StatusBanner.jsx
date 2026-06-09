import React from 'react';

export default function StatusBanner({ status, message, url }) {
  if (!status) return null;
  const isSuccess = status === 'success';
  const isError = status === 'error';
  const isWarning = status === 'warning';

  return (
    <div className={`toast ${isSuccess ? 'toast-success' : isError ? 'toast-error' : 'toast-warning'}`}>
      <span style={{ fontSize: 16 }}>
        {isSuccess ? '✓' : isError ? '✕' : '!'}
      </span>
      <div>
        <div style={{ fontWeight: 600 }}>{isSuccess ? 'Success' : isError ? 'Error' : 'Warning'}</div>
        <div>{message}</div>
        {url && (
          <div style={{ marginTop: 6 }}>
            <a href={url} target="_blank" rel="noopener noreferrer">
              Open in Jira →
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
