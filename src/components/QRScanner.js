import React, { useState, useEffect, useRef } from 'react';
import { QrCode, Camera, XCircle, CheckCircle, User, Calendar, Ticket, RefreshCw, X, AlertCircle } from 'lucide-react';
import jsQR from 'jsqr';

export default function QRScannerCamera() {
  const [hasPermission, setHasPermission] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [devices, setDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const scanIntervalRef = useRef(null);
  const requestAnimationFrameId = useRef(null);

  // Mark component as mounted
  useEffect(() => {
    setIsMounted(true);
    return () => {
      setIsMounted(false);
    };
  }, []);

  // Get available cameras
  useEffect(() => {
    const getCameras = async () => {
      try {
        // Request permission first to get device labels
        await navigator.mediaDevices.getUserMedia({ video: true })
          .then(stream => {
            stream.getTracks().forEach(track => track.stop());
          });

        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = devices.filter(device => device.kind === 'videoinput');
        
        console.log('Available cameras:', videoDevices);
        setDevices(videoDevices);
        
        if (videoDevices.length > 0 && !selectedDeviceId) {
          // Try to select back camera by default on mobile
          const backCamera = videoDevices.find(device => 
            device.label.toLowerCase().includes('back') || 
            device.label.toLowerCase().includes('rear') ||
            device.label.toLowerCase().includes('environment')
          );
          setSelectedDeviceId(backCamera ? backCamera.deviceId : videoDevices[0].deviceId);
        }
      } catch (err) {
        console.error('Error getting cameras:', err);
        setError('Unable to access camera list');
      }
    };

    if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
      getCameras();
    }
  }, []);

  // Start camera with improved constraints
  const startCamera = async () => {
    // Check if component is still mounted
    if (!isMounted) {
      console.log('Component not mounted yet');
      return;
    }

    setIsLoading(true);
    setError('');
    
    try {
      // Video element should always be available now since it's always rendered
      if (!videoRef.current) {
        console.error('Video ref is unexpectedly null');
        throw new Error('Camera interface failed to initialize. Please refresh the page.');
      }
      
      console.log('Video element is available');

      // Stop existing stream first
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }

      // Clear any existing scanning interval
      if (scanIntervalRef.current) {
        clearInterval(scanIntervalRef.current);
        scanIntervalRef.current = null;
      }

      if (requestAnimationFrameId.current) {
        cancelAnimationFrame(requestAnimationFrameId.current);
        requestAnimationFrameId.current = null;
      }

      // Build constraints based on device
      let constraints = {
        audio: false,
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'environment' // Prefer back camera
        }
      };

      // If specific device is selected, use it
      if (selectedDeviceId) {
        constraints.video = {
          deviceId: { exact: selectedDeviceId },
          width: { ideal: 1280 },
          height: { ideal: 720 }
        };
      }

      console.log('Requesting camera with constraints:', constraints);
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      // Double check video element still exists
      if (!videoRef.current) {
        console.error('Video element lost during stream acquisition');
        stream.getTracks().forEach(track => track.stop());
        throw new Error('Video element not available. Please refresh and try again.');
      }

      // Set up video element
      videoRef.current.srcObject = stream;
      streamRef.current = stream;
      
      // Wait for video to be ready
      await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Video load timeout after 10 seconds'));
        }, 10000);
        
        if (!videoRef.current) {
          clearTimeout(timeout);
          reject(new Error('Video element disappeared'));
          return;
        }
        
        videoRef.current.onloadedmetadata = () => {
          clearTimeout(timeout);
          if (videoRef.current) {
            console.log('Video metadata loaded:', {
              width: videoRef.current.videoWidth,
              height: videoRef.current.videoHeight,
              readyState: videoRef.current.readyState
            });
          }
          resolve();
        };

        // Fallback: if metadata already loaded
        if (videoRef.current.readyState >= 2) {
          clearTimeout(timeout);
          console.log('Video already loaded');
          resolve();
        }
      });

      // Play video
      if (videoRef.current) {
        try {
          await videoRef.current.play();
          console.log('Video playing successfully');
        } catch (playError) {
          console.error('Video play error:', playError);
          throw new Error('Unable to start video playback');
        }
      } else {
        throw new Error('Video element lost before play');
      }
      
      console.log('Camera started successfully');
      setHasPermission(true);
      setCameraActive(true);
      setIsLoading(false);
      
      // Start scanning after short delay to ensure video is rendering
      setTimeout(() => {
        if (videoRef.current && streamRef.current) {
          startScanning();
        }
      }, 500);
      
    } catch (err) {
      console.error('Error accessing camera:', err);
      setIsLoading(false);
      setHasPermission(false);
      setCameraActive(false);
      
      // Clean up any partial stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      
      let errorMessage = 'Unable to access camera. ';
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        errorMessage += 'Please grant camera permissions.';
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        errorMessage += 'No camera found on this device.';
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        errorMessage += 'Camera is already in use by another application.';
      } else if (err.name === 'OverconstrainedError') {
        errorMessage += 'Camera constraints not supported. Trying fallback...';
        // Retry with basic constraints
        setTimeout(() => tryFallbackCamera(), 1000);
        return;
      } else if (err.message && err.message.includes('Video element')) {
        errorMessage = err.message;
      } else {
        errorMessage += err.message || 'Unknown error occurred.';
      }
      
      setError(errorMessage);
    }
  };

  // Fallback camera start with minimal constraints
  const tryFallbackCamera = async () => {
    try {
      setIsLoading(true);
      setError('');
      
      // Video element should be available
      if (!videoRef.current) {
        throw new Error('Video element not available');
      }

      console.log('Trying fallback camera with minimal constraints');
      
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false
      });
      
      if (!videoRef.current) {
        stream.getTracks().forEach(track => track.stop());
        throw new Error('Video element disappeared during fallback');
      }
      
      videoRef.current.srcObject = stream;
      streamRef.current = stream;
      
      await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Fallback video load timeout'));
        }, 10000);
        
        if (!videoRef.current) {
          clearTimeout(timeout);
          reject(new Error('Video element lost'));
          return;
        }
        
        videoRef.current.onloadedmetadata = () => {
          clearTimeout(timeout);
          console.log('Fallback video loaded');
          resolve();
        };

        // Fallback if already loaded
        if (videoRef.current.readyState >= 2) {
          clearTimeout(timeout);
          resolve();
        }
      });
      
      if (videoRef.current) {
        await videoRef.current.play();
      } else {
        throw new Error('Video element lost before play');
      }
      
      setHasPermission(true);
      setCameraActive(true);
      setIsLoading(false);
      setError('');
      
      setTimeout(() => {
        if (videoRef.current && streamRef.current) {
          startScanning();
        }
      }, 500);
      
      console.log('Fallback camera started successfully');
    } catch (err) {
      console.error('Fallback camera failed:', err);
      setIsLoading(false);
      setCameraActive(false);
      
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      
      setError(err.message || 'Unable to start camera with any settings. Please check if your camera is working and refresh the page.');
    }
  };

  // Stop camera
  const stopCamera = () => {
    console.log('Stopping camera...');
    
    if (requestAnimationFrameId.current) {
      cancelAnimationFrame(requestAnimationFrameId.current);
      requestAnimationFrameId.current = null;
    }
    
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
      scanIntervalRef.current = null;
    }
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        track.stop();
        console.log('Stopped track:', track.label);
      });
      streamRef.current = null;
    }
    
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    
    setCameraActive(false);
    setScanning(false);
  };

  // Switch camera
  const switchCamera = async () => {
    if (devices.length <= 1) return;
    
    const currentIndex = devices.findIndex(d => d.deviceId === selectedDeviceId);
    const nextIndex = (currentIndex + 1) % devices.length;
    const nextDevice = devices[nextIndex];
    
    console.log('Switching to camera:', nextDevice.label);
    setSelectedDeviceId(nextDevice.deviceId);
    
    if (cameraActive) {
      stopCamera();
      // Give browser time to release the camera
      setTimeout(() => startCamera(), 300);
    }
  };

  // Improved scanning with requestAnimationFrame for better performance
  const startScanning = () => {
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
    }

    const scanFrame = () => {
      if (!videoRef.current || !canvasRef.current || !cameraActive) {
        return;
      }

      if (videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
        const canvas = canvasRef.current;
        const video = videoRef.current;
        const context = canvas.getContext('2d', { willReadFrequently: true });

        // Set canvas dimensions to match video
        if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
        }

        // Draw current video frame to canvas
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        try {
          const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
          
          const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: "dontInvert",
          });

          if (code && code.data && !scanning) {
            console.log('QR Code detected:', code.data);
            handleQRDetected(code.data);
          }
        } catch (err) {
          console.error('Error during QR scanning:', err);
        }
      }

      // Continue scanning
      if (cameraActive) {
        requestAnimationFrameId.current = requestAnimationFrame(scanFrame);
      }
    };

    // Start the scanning loop
    requestAnimationFrameId.current = requestAnimationFrame(scanFrame);
  };

  // Handle QR code detection
  const handleQRDetected = async (qrData) => {
    if (scanning) return; // Prevent multiple scans
    
    setScanning(true);
    console.log('Processing QR code:', qrData);
    
    // Provide haptic feedback
    if (navigator.vibrate) {
      navigator.vibrate(200);
    }

    try {
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const res = await fetch(`${apiUrl}/api/payment/scan-ticket`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketId: qrData.trim() })
      });

      const data = await res.json();

      if (data.success) {
        setResult({
          success: true,
          ticket: data.ticket
        });
        stopCamera(); // Stop camera after successful scan
      } else {
        setError(data.message || 'Invalid ticket');
        setResult({ success: false });
        setTimeout(() => {
          setScanning(false);
          setError('');
        }, 2000);
      }
    } catch (err) {
      console.error('Error scanning ticket:', err);
      setError('Error scanning ticket. Please try again.');
      setResult({ success: false });
      setTimeout(() => {
        setScanning(false);
        setError('');
      }, 2000);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const handleClose = () => {
    stopCamera();
    setResult(null);
    setError('');
  };

  const handleScanAnother = () => {
    setResult(null);
    setError('');
    setScanning(false);
    startCamera();
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-24 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <Camera className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">QR Scanner</h1>
          <p className="text-gray-600 dark:text-gray-400">Scan ticket QR codes to validate entry</p>
        </div>

        {/* Camera Scanner */}
        {!result && (
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-800 overflow-hidden">
            {/* Always render video element but hide when not active */}
            <div className={`relative ${cameraActive ? 'block' : 'hidden'}`}>
              {/* Video Feed */}
              <div className="relative bg-black" style={{ paddingBottom: '75%' }}>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="absolute inset-0 w-full h-full object-cover"
                />
                
                {/* Scanning Overlay */}
                <div className="absolute inset-0 flex items-center justify-center">
                  {/* Semi-transparent overlay */}
                  <div className="absolute inset-0 bg-black bg-opacity-40"></div>
                  
                  {/* Clear scanning area with corner borders */}
                  <div className="relative z-10 w-64 h-64">
                    {/* Corner borders */}
                    <div className="absolute top-0 left-0 w-16 h-16 border-t-4 border-l-4 border-indigo-500"></div>
                    <div className="absolute top-0 right-0 w-16 h-16 border-t-4 border-r-4 border-indigo-500"></div>
                    <div className="absolute bottom-0 left-0 w-16 h-16 border-b-4 border-l-4 border-indigo-500"></div>
                    <div className="absolute bottom-0 right-0 w-16 h-16 border-b-4 border-r-4 border-indigo-500"></div>
                    
                    {/* Animated scan line */}
                    <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent animate-scan-line"></div>
                  </div>
                </div>

                {/* Camera Controls */}
                <div className="absolute top-4 right-4 flex gap-2 z-20">
                  {devices.length > 1 && (
                    <button
                      onClick={switchCamera}
                      disabled={isLoading}
                      className="p-3 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm rounded-full hover:bg-white dark:hover:bg-gray-900 transition-all shadow-lg disabled:opacity-50"
                      title="Switch Camera"
                    >
                      <RefreshCw className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                    </button>
                  )}
                  <button
                    onClick={handleClose}
                    className="p-3 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm rounded-full hover:bg-white dark:hover:bg-gray-900 transition-all shadow-lg"
                    title="Close Camera"
                  >
                    <X className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                  </button>
                </div>

                {/* Scanning Status */}
                <div className="absolute bottom-4 left-0 right-0 flex justify-center z-20">
                  <div className="px-6 py-3 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm rounded-full">
                    {scanning ? (
                      <div className="flex items-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-indigo-600 border-t-transparent"></div>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          Validating...
                        </span>
                      </div>
                    ) : (
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        Position QR code in frame
                      </span>
                    )}
                  </div>
                </div>

                {/* Error Message */}
                {error && cameraActive && (
                  <div className="absolute bottom-20 left-4 right-4 z-20">
                    <div className="bg-red-500/90 backdrop-blur-sm text-white px-4 py-3 rounded-lg text-center animate-shake">
                      <p className="text-sm font-medium">{error}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Hidden canvas for QR processing */}
              <canvas ref={canvasRef} className="hidden" />
            </div>
            
            {!cameraActive && (
              <div className="p-8">
                <div className="text-center py-12">
                  <div className="w-24 h-24 bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/30 dark:to-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                    <QrCode className="w-12 h-12 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    Camera Permission Required
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    We need access to your camera to scan QR codes
                  </p>
                  <button
                    onClick={startCamera}
                    disabled={isLoading}
                    className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all font-medium inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                        Starting Camera...
                      </>
                    ) : (
                      <>
                        <Camera className="w-5 h-5" />
                        Enable Camera
                      </>
                    )}
                  </button>
                </div>

                {error && (
                  <div className="mt-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                        {!error.includes('Trying fallback') && (
                          <button
                            onClick={startCamera}
                            disabled={isLoading}
                            className="mt-3 text-sm text-red-700 dark:text-red-400 underline hover:no-underline disabled:opacity-50"
                          >
                            Try Again
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Browser compatibility check */}
                {!navigator.mediaDevices && (
                  <div className="mt-6 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-yellow-600 dark:text-yellow-400">
                        Your browser doesn't support camera access. Please use a modern browser like Chrome, Firefox, or Safari.
                      </p>
                    </div>
                  </div>
                )}

                {/* Instructions */}
                <div className="mt-8 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                  <h3 className="font-semibold text-blue-900 dark:text-blue-300 mb-2">How to use:</h3>
                  <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1">
                    <li>1. Click "Enable Camera" to start scanning</li>
                    <li>2. Position the QR code within the scanning frame</li>
                    <li>3. The system will automatically detect and validate the ticket</li>
                    <li>4. Each ticket can only be used once</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Result Display */}
        {result && (
          <div className={`bg-white dark:bg-gray-900 rounded-2xl shadow-lg border ${
            result.success 
              ? 'border-green-200 dark:border-green-800' 
              : 'border-red-200 dark:border-red-800'
          } p-8 animate-scale-in`}>
            <div className="text-center mb-6">
              {result.success ? (
                <>
                  <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce-in">
                    <CheckCircle className="w-10 h-10 text-green-600 dark:text-green-400" />
                  </div>
                  <h2 className="text-2xl font-bold text-green-600 dark:text-green-400 mb-2">
                    Valid Ticket!
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400">Entry granted</p>
                </>
              ) : (
                <>
                  <div className="w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce-in">
                    <XCircle className="w-10 h-10 text-red-600 dark:text-red-400" />
                  </div>
                  <h2 className="text-2xl font-bold text-red-600 dark:text-red-400 mb-2">
                    Invalid Ticket
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400">Entry denied</p>
                </>
              )}
            </div>

            {result.success && result.ticket && (
              <div className="space-y-4 pt-6 border-t border-gray-200 dark:border-gray-800">
                <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <User className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                  <div className="flex-1">
                    <p className="text-xs text-gray-600 dark:text-gray-400">Attendee</p>
                    <p className="font-semibold text-gray-900 dark:text-white">{result.ticket.userName}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{result.ticket.userEmail}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <Calendar className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                  <div className="flex-1">
                    <p className="text-xs text-gray-600 dark:text-gray-400">Event</p>
                    <p className="font-semibold text-gray-900 dark:text-white">{result.ticket.eventTitle}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <Ticket className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                  <div className="flex-1">
                    <p className="text-xs text-gray-600 dark:text-gray-400">Ticket Details</p>
                    <div className="flex justify-between items-center mt-1">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Quantity:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">{result.ticket.quantity}</span>
                    </div>
                    <div className="flex justify-between items-center mt-1">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Ticket ID:</span>
                      <span className="font-mono text-xs text-gray-900 dark:text-white break-all">{result.ticket.ticketId}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                  <p className="text-sm text-green-700 dark:text-green-400 text-center">
                    ✓ Scanned at {new Date(result.ticket.scannedAt).toLocaleString()}
                  </p>
                </div>
              </div>
            )}

            <button
              onClick={handleScanAnother}
              className="w-full mt-6 px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all font-medium"
            >
              Scan Another Ticket
            </button>
          </div>
        )}

        {/* Tips Section */}
        {!cameraActive && !result && (
          <div className="mt-8 bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-800 p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Tips for Best Results</h3>
            <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
              <div className="flex gap-3">
                <span className="text-indigo-600 dark:text-indigo-400">•</span>
                <p>Ensure good lighting for accurate scanning</p>
              </div>
              <div className="flex gap-3">
                <span className="text-indigo-600 dark:text-indigo-400">•</span>
                <p>Hold the QR code steady within the frame</p>
              </div>
              <div className="flex gap-3">
                <span className="text-indigo-600 dark:text-indigo-400">•</span>
                <p>Each ticket can only be scanned once</p>
              </div>
              <div className="flex gap-3">
                <span className="text-indigo-600 dark:text-indigo-400">•</span>
                <p>Use the switch camera button if available to try different cameras</p>
              </div>
              <div className="flex gap-3">
                <span className="text-indigo-600 dark:text-indigo-400">•</span>
                <p>Works on both mobile devices and desktop computers with webcams</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Custom CSS for animations */}
      <style jsx>{`
        @keyframes scan-line {
          0% {
            top: 0;
          }
          50% {
            top: 100%;
          }
          100% {
            top: 0;
          }
        }

        .animate-scan-line {
          animation: scan-line 2s ease-in-out infinite;
        }

        @keyframes scale-in {
          0% {
            opacity: 0;
            transform: scale(0.9);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }

        .animate-scale-in {
          animation: scale-in 0.3s ease-out;
        }

        @keyframes bounce-in {
          0% {
            opacity: 0;
            transform: scale(0.3);
          }
          50% {
            transform: scale(1.05);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }

        .animate-bounce-in {
          animation: bounce-in 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        }

        @keyframes shake {
          0%, 100% {
            transform: translateX(0);
          }
          10%, 30%, 50%, 70%, 90% {
            transform: translateX(-5px);
          }
          20%, 40%, 60%, 80% {
            transform: translateX(5px);
          }
        }

        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </div>
  );
}