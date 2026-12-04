import React, { useState } from 'react';
import CryptoJS from 'crypto-js';
import ApiConstants from '../api/constand.jsx';

const EncryptionTest = () => {
  const [testText, setTestText] = useState('admin');
  const [encrypted, setEncrypted] = useState('');
  const [decryptedFromServer, setDecryptedFromServer] = useState('');
  const [loading, setLoading] = useState(false);

  const handleEncrypt = () => {
    const encryptedText = CryptoJS.AES.encrypt(testText, 'secret-key').toString();
    setEncrypted(encryptedText);
    console.log('Plain text:', testText);
    console.log('Encrypted:', encryptedText);
  };

  const handleTestDecrypt = async () => {
    if (!encrypted) {
      alert('Please encrypt text first');
      return;
    }

    setLoading(true);
    try {
      const apiUrl = ApiConstants.getFullUrl(`${ApiConstants.userurl}/test-decrypt`);

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          EncryptedText: encrypted
        })
      });

      const data = await response.json();
      console.log('Server response:', data);

      if (data.success) {
        setDecryptedFromServer(data.decrypted);
      } else {
        setDecryptedFromServer('Error: ' + data.error);
      }
    } catch (err) {
      console.error('Test error:', err);
      setDecryptedFromServer('Connection error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTestLogin = async () => {
    const username = 'admin';
    const password = 'admin';

    const encryptedUsername = CryptoJS.AES.encrypt(username, 'secret-key').toString();
    const encryptedPassword = CryptoJS.AES.encrypt(password, 'secret-key').toString();

    console.log('Testing login with:');
    console.log('Username:', username, '-> Encrypted:', encryptedUsername);
    console.log('Password:', password, '-> Encrypted:', encryptedPassword);

    try {
      const response = await fetch('http://host.docker.internal/api/User', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          UserName: encryptedUsername,
          Password: encryptedPassword
        })
      });

      console.log('Response status:', response.status);
      const text = await response.text();
      console.log('Response text:', text);

      try {
        const data = JSON.parse(text);
        console.log('Response data:', data);
      } catch (e) {
        console.log('Not JSON response');
      }
    } catch (err) {
      console.error('Login test error:', err);
    }
  };

  return (
    <div style={{
      padding: '40px',
      maxWidth: '800px',
      margin: '0 auto',
      fontFamily: 'Arial, sans-serif'
    }}>
      <h1 style={{ color: '#667eea', marginBottom: '30px' }}>
        Encryption/Decryption Test
      </h1>

      {/* Test Input */}
      <div style={{ marginBottom: '30px' }}>
        <label style={{
          display: 'block',
          marginBottom: '10px',
          fontWeight: 'bold',
          color: '#1e293b'
        }}>
          Test Text:
        </label>
        <input
          type="text"
          value={testText}
          onChange={(e) => setTestText(e.target.value)}
          style={{
            width: '100%',
            padding: '12px',
            border: '2px solid #e2e8f0',
            borderRadius: '8px',
            fontSize: '16px',
            boxSizing: 'border-box'
          }}
        />
      </div>

      {/* Buttons */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '30px' }}>
        <button
          onClick={handleEncrypt}
          style={{
            padding: '12px 24px',
            background: '#667eea',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: '600'
          }}
        >
          1. Encrypt Text
        </button>

        <button
          onClick={handleTestDecrypt}
          disabled={!encrypted || loading}
          style={{
            padding: '12px 24px',
            background: encrypted && !loading ? '#10b981' : '#94a3b8',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: encrypted && !loading ? 'pointer' : 'not-allowed',
            fontSize: '16px',
            fontWeight: '600'
          }}
        >
          2. Test Server Decrypt
        </button>

        <button
          onClick={handleTestLogin}
          style={{
            padding: '12px 24px',
            background: '#f59e0b',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: '600'
          }}
        >
          3. Test Full Login
        </button>
      </div>

      {/* Results */}
      <div style={{
        background: '#f8fafc',
        border: '2px solid #e2e8f0',
        borderRadius: '12px',
        padding: '20px'
      }}>
        <h3 style={{ marginTop: 0, color: '#1e293b' }}>Results:</h3>

        <div style={{ marginBottom: '20px' }}>
          <strong>Original Text:</strong>
          <div style={{
            background: 'white',
            padding: '10px',
            borderRadius: '6px',
            marginTop: '5px',
            fontFamily: 'monospace',
            wordBreak: 'break-all'
          }}>
            {testText || '(empty)'}
          </div>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <strong>Encrypted (Frontend):</strong>
          <div style={{
            background: 'white',
            padding: '10px',
            borderRadius: '6px',
            marginTop: '5px',
            fontFamily: 'monospace',
            wordBreak: 'break-all',
            fontSize: '12px'
          }}>
            {encrypted || '(click "Encrypt Text" button)'}
          </div>
        </div>

        <div>
          <strong>Decrypted (Backend):</strong>
          <div style={{
            background: 'white',
            padding: '10px',
            borderRadius: '6px',
            marginTop: '5px',
            fontFamily: 'monospace',
            wordBreak: 'break-all',
            color: decryptedFromServer === testText ? '#10b981' : '#ef4444'
          }}>
            {decryptedFromServer || '(click "Test Server Decrypt" button)'}
          </div>
        </div>

        {decryptedFromServer && (
          <div style={{
            marginTop: '20px',
            padding: '15px',
            background: decryptedFromServer === testText ? '#d1fae5' : '#fee2e2',
            color: decryptedFromServer === testText ? '#065f46' : '#991b1b',
            borderRadius: '8px',
            fontWeight: 'bold'
          }}>
            {decryptedFromServer === testText
              ? '✅ SUCCESS: Encryption/Decryption working correctly!'
              : '❌ FAILED: Decrypted text does not match original'}
          </div>
        )}
      </div>

      {/* Instructions */}
      <div style={{
        marginTop: '30px',
        padding: '20px',
        background: '#fffbeb',
        border: '2px solid #fbbf24',
        borderRadius: '12px'
      }}>
        <h3 style={{ marginTop: 0, color: '#92400e' }}>Instructions:</h3>
        <ol style={{ color: '#92400e', lineHeight: '1.8' }}>
          <li>Enter text to test (default: "admin")</li>
          <li>Click "Encrypt Text" to encrypt using CryptoJS</li>
          <li>Click "Test Server Decrypt" to send to C# backend</li>
          <li>Check if decrypted text matches original</li>
          <li>Click "Test Full Login" to test actual login with admin/admin</li>
          <li>Open browser console (F12) to see detailed logs</li>
        </ol>
      </div>
    </div>
  );
};

export default EncryptionTest;