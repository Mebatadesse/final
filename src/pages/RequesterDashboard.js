import React, { useState, useEffect, useCallback } from 'react';
import DynamicForms from '../DynamicForms';
import FormManager from './FormManager';
import FormViewer from './FormViewer';
import { getMyQueue, getDashboardData, getMyRequests } from '../services/formApi';
import './RequesterDashboard.css';

const RequesterDashboard = ({ user, activeTab }) => {
  const currentUser = user;
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedComponent, setSelectedComponent] = useState(null);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestFilters, setRequestFilters] = useState({
    status: 'all',
    category: 'all',
    priority: 'all',
    dateRange: 'all'
  });
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [error, setError] = useState(null);
  const [requestSearchTerm, setRequestSearchTerm] = useState('');
  const [favoriteForms, setFavoriteForms] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [selectedCategoryGroup, setSelectedCategoryGroup] = useState(null);
  const [dashboardStats, setDashboardStats] = useState({
    pending: 0,
    inReview: 0,
    completed: 0,
    rejected: 0,
    total: 0
  });
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationPolling, setNotificationPolling] = useState(null);
  
  // NEW: Drafts state
  const [drafts, setDrafts] = useState([]);
  const [draftSearchTerm, setDraftSearchTerm] = useState('');
  const [showDraftModal, setShowDraftModal] = useState(false);
  
  // NEW: Customer Complaint state
  const [customerComplaint, setCustomerComplaint] = useState('');
  const [complaintSubmitted, setComplaintSubmitted] = useState(false);
  const [complaintLoading, setComplaintLoading] = useState(false);
  const [complaintError, setComplaintError] = useState('');
  const [complaintSuccess, setComplaintSuccess] = useState('');
  const [complaintCategory, setComplaintCategory] = useState('general');
  const [complaintPriority, setComplaintPriority] = useState('medium');
  const [complaintTitle, setComplaintTitle] = useState('');
  const [complaintEmail, setComplaintEmail] = useState(currentUser?.email || '');
  const [complaintPhone, setComplaintPhone] = useState(currentUser?.phone || '');
  
  // NEW: Complaints List state
  const [myComplaints, setMyComplaints] = useState([]);
  const [complaintsLoading, setComplaintsLoading] = useState(false);
  const [complaintStats, setComplaintStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    closed: 0
  });
  
  // NEW: Notification Panel state
  const [showNotificationPanel, setShowNotificationPanel] = useState(false);
  const [notificationMarkingRead, setNotificationMarkingRead] = useState(false);
  const [notificationError, setNotificationError] = useState('');
  // ✅ ADD THESE STATES (right after your existing states):
// ADD THESE STATES near your other state declarations (around line 58-90)
const [selectedRequest, setSelectedRequest] = useState(null);
const [showRequestDetails, setShowRequestDetails] = useState(false);
// Feedback System States
const [selectedComplaint, setSelectedComplaint] = useState(null);
const [complaintDetails, setComplaintDetails] = useState(null);
const [showComplaintDetails, setShowComplaintDetails] = useState(false);
const [newReply, setNewReply] = useState('');
const [submittingReply, setSubmittingReply] = useState(false);
const [acknowledgingFeedback, setAcknowledgingFeedback] = useState(false);
  const BACKEND_URL = 'http://localhost:5001/api';

  // Cleanup effect
  useEffect(() => {
    return () => {
      document.body.classList.remove('form-full-page-mode');
      // Cleanup polling on unmount
      if (notificationPolling) {
        clearInterval(notificationPolling);
      }
    };
  }, [notificationPolling]);

  // Show temporary notification banner
  const showTempNotification = useCallback((message, type = 'info') => {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `temp-notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 12px 20px;
      background: ${type === 'error' ? '#f44336' : type === 'success' ? '#4caf50' : '#2196f3'};
      color: white;
      border-radius: 4px;
      z-index: 9999;
      box-shadow: 0 2px 5px rgba(0,0,0,0.2);
      animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
      notification.style.animation = 'slideOut 0.3s ease';
      setTimeout(() => {
        if (notification.parentNode) {
          document.body.removeChild(notification);
        }
      }, 300);
    }, 3000);
    
    // Add CSS animations if not already present
    if (!document.querySelector('#notification-animations')) {
      const style = document.createElement('style');
      style.id = 'notification-animations';
      style.textContent = `
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
          from { transform: translateX(0); opacity: 1; }
          to { transform: translateX(100%); opacity: 0; }
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  // Load drafts from localStorage
  const loadDrafts = useCallback(() => {
    if (!currentUser?.email) return;
    
    const savedDrafts = localStorage.getItem(`insa_drafts_${currentUser.email}`);
    if (savedDrafts) {
      try {
        const parsedDrafts = JSON.parse(savedDrafts);
        setDrafts(parsedDrafts);
        console.log(`📝 Loaded ${parsedDrafts.length} drafts for ${currentUser.email}`);
      } catch (error) {
        console.error('Error loading drafts:', error);
      }
    }
  }, [currentUser?.email]);

  // Save drafts to localStorage
  const saveDrafts = useCallback((updatedDrafts) => {
    if (currentUser?.email) {
      localStorage.setItem(`insa_drafts_${currentUser.email}`, JSON.stringify(updatedDrafts));
      setDrafts(updatedDrafts);
    }
  }, [currentUser?.email]);

  // ✅ NEW: Load user complaints from backend
  const loadMyComplaints = useCallback(async () => {
    try {
      setComplaintsLoading(true);
      console.log(`📋 Loading complaints for user: ${currentUser?.id}`);
      
      // Get user complaints
      const response = await fetch(`${BACKEND_URL}/complaints/user/${currentUser?.id}`);
      const result = await response.json();
      
      if (result.success) {
        setMyComplaints(result.data || []);
        
        // Calculate complaint stats
        const stats = {
          total: result.data?.length || 0,
          pending: result.data?.filter(c => c.status === 'pending').length || 0,
          inProgress: result.data?.filter(c => c.status === 'in-progress').length || 0,
          resolved: result.data?.filter(c => c.status === 'resolved').length || 0,
          closed: result.data?.filter(c => c.status === 'closed').length || 0
        };
        
        setComplaintStats(stats);
        console.log(`✅ Loaded ${stats.total} complaints for ${currentUser?.name}`);
      } else {
        console.warn('Failed to load complaints:', result.message);
      }
    } catch (error) {
      console.error('❌ Error loading complaints:', error);
    } finally {
      setComplaintsLoading(false);
    }
  }, [currentUser?.id, currentUser?.name, BACKEND_URL]);
// ✅ ADD THESE NEW FUNCTIONS (after loadMyComplaints function):

// Load detailed complaint information with comments/feedback
const loadComplaintDetails = useCallback(async (complaintId) => {
  try {
    console.log(`📋 Loading details for complaint: ${complaintId}`);
    
    const response = await fetch(`${BACKEND_URL}/complaints/${complaintId}`);
    const result = await response.json();
    
    if (result.success) {
      setComplaintDetails(result.data);
      console.log(`✅ Loaded complaint details with ${result.data?.comments?.length || 0} comments`);
      return result.data;
    } else {
      console.warn('Failed to load complaint details:', result.message);
      return null;
    }
  } catch (error) {
    console.error('❌ Error loading complaint details:', error);
    return null;
  }
}, [BACKEND_URL]);

// Handle viewing complaint details with feedback
const handleViewComplaintDetails = async (complaint) => {
  setSelectedComplaint(complaint);
  setNewReply('');
  
  // Load detailed complaint information
  const details = await loadComplaintDetails(complaint._id);
  
  if (details) {
    setComplaintDetails(details);
    setShowComplaintDetails(true);
  } else {
    // Fallback to basic alert if details fail to load
    alert(`Complaint Details:\n\nReference: ${complaint.referenceNumber}\nStatus: ${complaint.status}\nPriority: ${complaint.priority}\nSubmitted: ${formatDate(complaint.createdAt)}\nAssigned to: ${complaint.assignedToSubdepartment} sub-department\n\nDescription:\n${complaint.description}`);
  }
};

// Submit reply to feedback
const handleSubmitReply = async () => {
  if (!newReply.trim() || !selectedComplaint?._id) 
    ;
  
  setSubmittingReply(true);
  
  try {
    const response = await fetch(`${BACKEND_URL}/complaints/${selectedComplaint._id}/add-comment`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        comment: newReply.trim(),
        userId: currentUser._id,
        isInternal: false // Requester comments are always external
      })
    });
    
    const result = await response.json();
    
    if (result.success) {
      // Refresh complaint details
      const updatedDetails = await loadComplaintDetails(selectedComplaint._id);
      if (updatedDetails) {
        setComplaintDetails(updatedDetails);
      }
      
      // Refresh complaints list
      loadMyComplaints();
      
      // Clear reply input
      setNewReply('');
      
      // Show success message
      showTempNotification('Your reply has been submitted successfully', 'success');
    } else {
      showTempNotification(result.message || 'Failed to submit reply', 'error');
    }
  } catch (error) {
    console.error('Error submitting reply:', error);
    showTempNotification('Failed to submit reply', 'error');
  } finally {
    setSubmittingReply(false);
  }
};

// Acknowledge feedback
const handleAcknowledgeFeedback = async () => {
  if (!selectedComplaint?._id || !complaintDetails) return;
  
  setAcknowledgingFeedback(true);
  
  try {
    // Add a comment indicating acknowledgment
    const response = await fetch(`${BACKEND_URL}/complaints/${selectedComplaint._id}/add-comment`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        comment: `✅ Feedback acknowledged by requester on ${new Date().toLocaleDateString()}`,
        userId: currentUser._id,
        isInternal: true // Internal note
      })
    });
    
    const result = await response.json();
    
    if (result.success) {
      // Refresh complaint details
      const updatedDetails = await loadComplaintDetails(selectedComplaint._id);
      if (updatedDetails) {
        setComplaintDetails(updatedDetails);
      }
      
      showTempNotification('Feedback acknowledged', 'success');
    } else {
      showTempNotification(result.message || 'Failed to acknowledge feedback', 'error');
    }
  } catch (error) {
    console.error('Error acknowledging feedback:', error);
    showTempNotification('Failed to acknowledge feedback', 'error');
  } finally {
    setAcknowledgingFeedback(false);
  }
};
  // ✅ NEW: Load notifications from backend
  const loadNotifications = useCallback(async () => {
    try {
      setNotificationsLoading(true);
      setNotificationError('');
      console.log(`📢 Loading notifications for: ${currentUser.email}`);
      
      // Use userId for notifications endpoint
      const response = await fetch(`${BACKEND_URL}/notifications/${currentUser.id}`);
      const result = await response.json();
      
      if (result.success) {
        setNotifications(result.data || []);
        // Calculate unread count
        const unread = result.data.filter(n => n.status === 'unread').length;
        setUnreadCount(unread);
        console.log(`✅ Loaded ${result.data.length} notifications (${unread} unread)`);
      } else {
        console.warn('Failed to load notifications:', result.message);
        setNotificationError(result.message || 'Failed to load notifications');
      }
    } catch (error) {
      console.error('Error loading notifications:', error);
      setNotificationError('Network error. Please check connection.');
    } finally {
      setNotificationsLoading(false);
    }
  }, [currentUser?.id, currentUser?.email, BACKEND_URL]);

  // ✅ NEW: Mark notifications as read
  const markNotificationsAsRead = useCallback(async (notificationIds = []) => {
    try {
      setNotificationMarkingRead(true);
      
      const response = await fetch(`${BACKEND_URL}/notifications/mark-read`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: currentUser.id,
          notificationIds: notificationIds
        })
      });
      
      const result = await response.json();
      
      if (result.success) {
        console.log(`✅ Marked ${result.modifiedCount} notifications as read`);
        
        // Update local state
        if (notificationIds.length > 0) {
          // Mark specific notifications as read
          setNotifications(prev => prev.map(notification => {
            if (notificationIds.includes(notification._id)) {
              return { ...notification, status: 'read', readAt: new Date() };
            }
            return notification;
          }));
        } else {
          // Mark all as read
          setNotifications(prev => prev.map(notification => ({
            ...notification,
            status: 'read',
            readAt: new Date()
          })));
        }
        
        // Update unread count
        const updatedUnread = notificationIds.length > 0 
          ? notifications.filter(n => n.status === 'unread' && !notificationIds.includes(n._id)).length
          : 0;
        setUnreadCount(updatedUnread);
        
        // Show success message
        if (result.modifiedCount > 0) {
          showTempNotification(`${result.modifiedCount} notification(s) marked as read`, 'success');
        }
      } else {
        console.warn('Failed to mark notifications as read:', result.message);
        showTempNotification('Failed to mark notifications as read', 'error');
      }
    } catch (error) {
      console.error('Error marking notifications as read:', error);
      showTempNotification('Failed to update notifications', 'error');
    } finally {
      setNotificationMarkingRead(false);
    }
  }, [currentUser?.id, notifications, showTempNotification, BACKEND_URL]);

  // ✅ NEW: Clear all notifications
  const clearAllNotifications = useCallback(async () => {
    if (!window.confirm('Are you sure you want to clear all notifications?')) return;
    
    try {
      const response = await fetch(`${BACKEND_URL}/notifications/clear-all`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: currentUser.id
        })
      });
      
      const result = await response.json();
      
      if (result.success) {
        console.log(`✅ Cleared ${result.deletedCount} notifications`);
        setNotifications([]);
        setUnreadCount(0);
        showTempNotification('All notifications cleared', 'success');
      } else {
        console.warn('Failed to clear notifications:', result.message);
        showTempNotification('Failed to clear notifications', 'error');
      }
    } catch (error) {
      console.error('Error clearing notifications:', error);
      showTempNotification('Failed to clear notifications', 'error');
    }
  }, [currentUser?.id, showTempNotification, BACKEND_URL]);

  // ✅ NEW: Setup polling for notifications
  const setupNotificationPolling = useCallback(() => {
    // Clear existing interval
    if (notificationPolling) {
      clearInterval(notificationPolling);
    }
    
    // Load notifications immediately
    loadNotifications();
    
    // Set up polling every 30 seconds
    const interval = setInterval(() => {
      console.log('🔄 Polling for new notifications...');
      loadNotifications();
    }, 30000); // 30 seconds
    
    setNotificationPolling(interval);
    
    return interval;
  }, [loadNotifications]);

  // Handle back from custom component
  const handleBackFromCustomComponent = () => {
    setSelectedComponent(null);
    document.body.classList.remove('form-full-page-mode');
    
    // Refresh data based on current tab
    if (activeTab === 'dashboard') {
      loadMyRequests('dashboard');
    } else if (activeTab === 'my-requests') {
      loadAllRequests();
    } else if (activeTab === 'pending' || activeTab === 'in-review' || 
               activeTab === 'completed' || activeTab === 'rejected') {
      loadMyRequests(activeTab);
    } else if (activeTab === 'customer-complaint') {
      loadMyComplaints();
    } else if (activeTab === 'notifications') {
      loadNotifications();
    }
    
    loadDrafts(); // Reload drafts when returning
    showTempNotification('Returned to dashboard', 'info');
  };

  // Generate forms using DYNAMIC FormManager
  const generateForms = () => {
    return FormManager.generateForms(currentUser, handleBackFromCustomComponent, BACKEND_URL);
  };

  const availableForms = generateForms();
  const categoryGroups = FormManager.categoryGroups;

  // Initialize favorite forms from localStorage
  useEffect(() => {
    FormManager.initializeFavoriteForms(currentUser, setFavoriteForms);
  }, [currentUser]);

  // Save favorite forms to localStorage
  useEffect(() => {
    FormManager.saveFavoriteForms(currentUser, favoriteForms);
  }, [favoriteForms, currentUser]);

  // Helper function to filter out rejected/cancelled requests
  const filterNonRejectedRequests = useCallback((requestsList) => {
    return requestsList.filter(request => 
      request.status !== 'rejected' && request.status !== 'cancelled'
    );
  }, []);

  // ✅ NEW: Calculate dashboard stats from requests (excluding rejected for recent display)
  const calculateDashboardStats = useCallback((requests) => {
    const stats = {
      pending: requests.filter(r => r.status === 'pending').length,
      inReview: requests.filter(r => r.status?.includes('under-')).length,
      completed: requests.filter(r => r.status === 'completed').length,
      rejected: requests.filter(r => r.status === 'rejected').length,
      cancelled: requests.filter(r => r.status === 'cancelled').length,
      total: requests.length
    };
    
    setDashboardStats(stats);
    console.log('📊 Dashboard stats calculated for', currentUser?.name, ':', stats);
  }, [currentUser?.name]);

  // ✅ UPDATED: Load MY REQUESTS from backend
  const loadMyRequests = useCallback(async (tab = 'my-requests') => {
    try {
      setLoading(true);
      setError(null);
      
      console.log(`🔄 Loading ${tab} for: ${currentUser?.email} (Sub-department: ${currentUser?.subdepartment})`);
      
      let result;
      
      if (tab === 'dashboard') {
        // For dashboard, load dashboard data (includes stats and recent requests)
        const dashboardResult = await getDashboardData(currentUser?.email);
        if (dashboardResult.success) {
          // Filter out demo requests
          const userRequests = dashboardResult.data?.recentRequests || [];
          const filteredRequests = userRequests.filter(request => 
            request.requesterEmail === currentUser?.email
          );
          
          setRequests(filteredRequests);
          setDashboardStats(dashboardResult.data?.stats || {
            pending: 0,
            inReview: 0,
            completed: 0,
            rejected: 0,
            total: 0
          });
        } else {
          throw new Error(dashboardResult.error);
        }
      } else {
        // For other tabs, use the my-queue endpoint with specific tab
        result = await getMyQueue(
          currentUser?.id,
          currentUser?.role,
          currentUser?.subdepartment,
          tab,
          true,
          currentUser?.email
        );
        
        if (result.success) {
          // Filter out demo requests and only show current user's requests
          const allRequests = result.data || [];
          const userRequests = allRequests.filter(request => 
            request.requesterEmail === currentUser?.email
          );
          
          setRequests(userRequests);
          
          // Calculate stats from the loaded requests
          calculateDashboardStats(userRequests);
          
          console.log(`✅ Loaded ${userRequests.length} requests for ${currentUser?.name}`);
        } else {
          throw new Error(result.error);
        }
      }
    } catch (error) {
      console.error('❌ Error loading requests:', error);
      setError(error.message || 'Failed to load requests');
      showTempNotification('Failed to load requests', 'error');
    } finally {
      setLoading(false);
    }
  }, [currentUser, showTempNotification, calculateDashboardStats]);

  // ✅ UPDATED: Load ALL requests for requester
  const loadAllRequests = useCallback(async () => {
    try {
      console.log(`📋 Loading ALL requests for: ${currentUser?.email}`);
      
      const result = await getMyRequests(currentUser?.email);
      
      if (result.success) {
        // Filter out demo requests and only show current user's requests
        const allRequests = result.data || [];
        const userRequests = allRequests.filter(request => 
          request.requesterEmail === currentUser?.email
        );
        
        setRequests(userRequests);
        
        if (result.stats) {
          setDashboardStats(result.stats);
        } else {
          calculateDashboardStats(userRequests);
        }
        
        console.log(`✅ Loaded ${userRequests.length} total requests for ${currentUser?.name}`);
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('Error loading all requests:', error);
      setError(error.message || 'Failed to load requests');
    }
  }, [currentUser, calculateDashboardStats]);

  // ✅ IMPROVED: Handle Customer Complaint submission with better error handling
const handleSubmitComplaint = async (e) => {
  e.preventDefault();
  
  if (!customerComplaint.trim()) {
    setComplaintError('Please enter your complaint details');
    return;
  }
  
  setComplaintLoading(true);
  setComplaintError('');
  setComplaintSuccess('');
  
  try {
    // Validate user data
    if (!currentUser?.email) {
      throw new Error('User not authenticated. Please log in again.');
    }
    
    console.log('📤 Submitting complaint with data:', {
      description: customerComplaint.substring(0, 50) + '...',
      priority: complaintPriority,
      userEmail: currentUser.email,
      userSubdepartment: currentUser.subdepartment
    });
    
    // Use the correct URL (BACKEND_URL already includes /api)
    const submitUrl = `${BACKEND_URL}/complaints/submit`;
    console.log('🔗 Sending request to:', submitUrl);
    
    const requestBody = {
      description: customerComplaint.trim(),
      priority: complaintPriority,
      user: {
        email: currentUser.email,
        name: currentUser.name,
        employeeId: currentUser.employeeId,
        department: currentUser.department,
        subdepartment: currentUser.subdepartment,
        phone: complaintPhone || currentUser.phone || '',
        role: currentUser.role
      }
    };
    
    console.log('📦 Request body:', JSON.stringify(requestBody, null, 2));
    
    const response = await fetch(submitUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });
    
    console.log('📡 Response status:', response.status);
    console.log('📡 Response headers:', Object.fromEntries(response.headers.entries()));
    
    const responseText = await response.text();
    console.log('📨 Response text:', responseText);
    
    let result;
    try {
      result = JSON.parse(responseText);
    } catch (parseError) {
      console.error('❌ Failed to parse response as JSON:', responseText);
      throw new Error(`Server returned invalid JSON: ${responseText.substring(0, 100)}...`);
    }
    
    if (!response.ok) {
      console.error('❌ Server error response:', result);
      throw new Error(result.message || `Server error: ${response.status} ${response.statusText}`);
    }
    
    console.log('✅ Complaint submission successful:', result);
    
    if (result.success) {
      const successMessage = `Your complaint has been submitted successfully! Reference: ${result.referenceNumber || 'N/A'}`;

      setComplaintSuccess(successMessage);
      setCustomerComplaint('');
      setComplaintSubmitted(true);
      
      // Load the updated complaints list
      loadMyComplaints();
      
      // Reset form after 5 seconds
      setTimeout(() => {
        setComplaintSubmitted(false);
      }, 5000);
    } else {
      throw new Error(result.message || 'Failed to submit complaint. Please try again.');
    }
  } catch (error) {
    console.error('❌ Error submitting complaint:', error);
    
    // Provide more specific error messages
    let errorMessage = error.message;
    
    if (error.message.includes('Failed to fetch')) {
      errorMessage = 'Cannot connect to the server. Please make sure the backend server is running on http://localhost:5001';
    } else if (error.message.includes('NetworkError')) {
      errorMessage = 'Network error. Please check your internet connection.';
    } else if (error.message.includes('CORS')) {
      errorMessage = 'Cross-origin request blocked. Please check server CORS settings.';
    }
    
    setComplaintError(`⚠️ ${errorMessage}`);
  } finally {
    setComplaintLoading(false);
  }
};

  // ✅ NEW: Notification icon click handler
  const handleNotificationIconClick = () => {
    setShowNotificationPanel(!showNotificationPanel);
    if (!showNotificationPanel) {
      loadNotifications();
    }
  };

  // ✅ NEW: Notification item click handler
 // ✅ UPDATED: Handle notification click to open the corresponding item
const handleNotificationClick = (notification) => {
  // Mark this notification as read
  markNotificationsAsRead([notification._id]);
  
  console.log('🔔 Notification clicked:', {
    type: notification.type,
    requestId: notification.requestId,
    complaintId: notification.complaintId
  });
  
  // If there's an action link, navigate to it
  if (notification.actionLink) {
    // Navigate to the action link
    window.location.href = notification.actionLink;
  } else if (notification.requestId) {
    // Find and open the corresponding request
    const foundRequest = requests.find(req => req._id === notification.requestId);
    if (foundRequest) {
      console.log('📄 Opening request:', foundRequest._id);
      handleViewRequest(foundRequest);
    } else {
      // Try to load the request first
      console.log('🔍 Request not in cache, loading from API...');
      loadRequestById(notification.requestId);
    }
  } else if (notification.complaintId) {
    // Find and open the corresponding complaint
    const foundComplaint = myComplaints.find(comp => comp._id === notification.complaintId);
    if (foundComplaint) {
      console.log('📋 Opening complaint:', foundComplaint._id);
      handleViewComplaintDetails(foundComplaint);
    } else {
      // Try to load the complaint first
      console.log('🔍 Complaint not in cache, loading from API...');
      loadComplaintDetails(notification.complaintId).then(details => {
        if (details) {
          setComplaintDetails(details);
          setShowComplaintDetails(true);
        }
      });
    }
  } else {
    // Show notification details in a modal
    alert(`Notification: ${notification.title}\n\n${notification.message}\n\nSent: ${formatDate(notification.createdAt)}`);
  }
};

// ✅ NEW: Load specific request by ID
const loadRequestById = async (requestId) => {
  try {
    console.log(`📄 Loading request: ${requestId}`);
    
    const response = await fetch(`${BACKEND_URL}/requests/${requestId}`);
    const result = await response.json();
    
    if (result.success) {
      console.log('✅ Request loaded:', result.data._id);
      handleViewRequest(result.data);
    } else {
      console.warn('Failed to load request:', result.message);
      alert(`Unable to open request. ${result.message || 'Request not found.'}`);
    }
  } catch (error) {
    console.error('❌ Error loading request:', error);
    alert('Failed to load request. Please try again.');
  }
};

// ✅ NEW: Handle view request (similar to handleViewForm but simpler)
const handleViewRequest = (request) => {
  setSelectedRequest(request);
  setShowRequestDetails(true);
};

  // ✅ UPDATED: Load data based on active tab
  useEffect(() => {
    if (!currentUser?.email) return;
    
    console.log(`📊 Loading ${activeTab} for ${currentUser?.email}`);
    
    switch(activeTab) {
      case 'notifications':
        // Setup polling when notifications tab is active
        const interval = setupNotificationPolling();
        return () => clearInterval(interval);
      case 'dashboard':
        loadMyRequests('dashboard');
        // Setup polling for notifications in dashboard too
        const dashboardInterval = setupNotificationPolling();
        return () => clearInterval(dashboardInterval);
      case 'my-requests':
        loadAllRequests();
        break;
      case 'create-request':
        if (dashboardStats.total === 0) {
          loadMyRequests('dashboard');
        }
        break;
      case 'draft':
        loadDrafts();
        break;
      case 'customer-complaint':
        // Load complaints when tab is selected
        loadMyComplaints();
        setComplaintError('');
        setComplaintSuccess('');
        break;
      default:
        if (activeTab === 'pending' || activeTab === 'in-review' || 
          activeTab === 'completed' || activeTab === 'rejected') {
          loadMyRequests(activeTab);
        }
        break;
    }
  }, [activeTab, currentUser?.email, loadMyRequests, loadAllRequests, loadDrafts, loadNotifications, dashboardStats.total, loadMyComplaints, setupNotificationPolling]);

  // Filter forms based on category group and search
  const filteredForms = FormManager.filterForms(availableForms, selectedCategoryGroup, searchTerm);

  // Sort forms by favorites
  const sortedForms = FormManager.sortFormsByFavorites(filteredForms, favoriteForms);

  // ✅ UPDATED: Filter and sort requests
  const filteredRequests = requests
    .filter(request => {
      if (!request) return false;
      
      const matchesStatus = requestFilters.status === 'all' || 
                           (request.status === requestFilters.status);
      const matchesPriority = requestFilters.priority === 'all' || 
                             (request.priority === requestFilters.priority);
      
      const matchesCategory = requestFilters.category === 'all' || 
                             (request.formName && request.formName.toLowerCase().includes(requestFilters.category.toLowerCase())) ||
                             (request.formType && request.formType.toLowerCase() === requestFilters.category.toLowerCase());
      
      return matchesStatus && matchesCategory && matchesPriority;
    })
    .filter(request => {
      if (!request) return false;
      
      const searchLower = requestSearchTerm.toLowerCase();
      
      const requestIdStr = request._id ? 
                          (request._id.toString ? request._id.toString().substr(-6) : String(request._id).substr(-6)) : 
                          '';
      
      const formNameStr = request.formName ? 
                         (typeof request.formName === 'string' ? request.formName.toLowerCase() : 
                         request.formName.toString ? request.formName.toString().toLowerCase() : '') : 
                         '';
      
      const requesterNameStr = request.requesterName ? 
                              (typeof request.requesterName === 'string' ? request.requesterName.toLowerCase() : 
                              request.requesterName.toString ? request.requesterName.toString().toLowerCase() : '') : 
                              '';
      
      return requestIdStr.includes(requestSearchTerm) ||
             formNameStr.includes(searchLower) ||
             requesterNameStr.includes(searchLower);
    })
    .sort((a, b) => {
      const order = sortOrder === 'asc' ? 1 : -1;
      
      if (sortBy === 'createdAt') {
        const aDate = new Date(a.createdAt || 0);
        const bDate = new Date(b.createdAt || 0);
        return (aDate - bDate) * order;
      }
      
      if (sortBy === 'priority') {
        const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
        const aPriority = priorityOrder[a.priority] || 0;
        const bPriority = priorityOrder[b.priority] || 0;
        return (aPriority - bPriority) * order;
      }
      
      const aValue = a[sortBy] || '';
      const bValue = b[sortBy] || '';
      return (aValue < bValue ? -1 : 1) * order;
    });

  // Filter drafts based on search
  const filteredDrafts = drafts.filter(draft => {
    if (!draft) return false;
    
    const searchLower = draftSearchTerm.toLowerCase();
    const formNameStr = draft.formName ? draft.formName.toLowerCase() : '';
    const formTypeStr = draft.formType ? draft.formType.toLowerCase() : '';
    
    return formNameStr.includes(searchLower) || formTypeStr.includes(searchLower);
  });

  // Handle form selection - Dynamic Forms Interface
  const handleFormSelect = () => {
    document.body.classList.add('form-full-page-mode');
    
    setSelectedComponent({
      component: DynamicForms,
      config: {
        user: currentUser,
        onBack: handleBackFromCustomComponent,
        backendUrl: BACKEND_URL
      },
      user: currentUser
    });
  };

  // Handle category group selection
  const handleCategoryGroupSelect = (categoryGroupId) => {
    if (categoryGroupId === 'general') {
      handleFormSelect();
    } else {
      setSelectedCategoryGroup(categoryGroupId);
    }
  };

  // Handle individual form selection
  const handleIndividualFormSelect = (formConfig) => {
    FormManager.handleFormSelect(
      formConfig, 
      setSelectedComponent, 
      currentUser, 
      handleBackFromCustomComponent, 
      BACKEND_URL, 
      showTempNotification
    );
  };

  // Handle request click to show details
  const handleRequestClick = (request) => {
    setShowRequestModal(true);
  };

  // Handle draft click
  const handleDraftClick = (draft) => {
    setShowDraftModal(true);
  };

  // ✅ NEW: Handle complaint click to view details
  // ✅ REPLACE the existing handleComplaintClick function with this:

// ✅ UPDATED: Handle complaint click with feedback check
const handleComplaintClick = async (complaint) => {
  console.log('📋 Viewing complaint:', complaint.referenceNumber);
  
  // Check if there's new feedback
  const details = await loadComplaintDetails(complaint._id);
  
  if (!details) {
    showTempNotification('Failed to load complaint details', 'error');
    return;
  }
  
  // Check for unread feedback (comments from non-requesters)
  const staffComments = details.comments?.filter(comment => 
    comment.userRole !== 'requester' && !comment.isInternal
  ) || [];
  
  const hasNewFeedback = staffComments.length > 0;
  
  setSelectedComplaint(complaint);
  setComplaintDetails(details);
  setNewReply(''); // Clear any existing reply
  
  if (hasNewFeedback) {
    // Check if user has seen this feedback before
    const seenFeedbackKey = `seen_feedback_${complaint._id}`;
    const lastSeenCount = localStorage.getItem(seenFeedbackKey) || 0;
    const currentCount = staffComments.length;
    
    if (currentCount > lastSeenCount) {
      // New feedback since last view
      showTempNotification(`📢 New feedback from ${complaint.assignedToSubdepartment} staff!`, 'info');
    }
    
    // Update last seen count
    localStorage.setItem(seenFeedbackKey, currentCount);
  }
  
  // Show the details modal
  setShowComplaintDetails(true);
};
  // FIXED: Continue editing a draft
  const continueDraft = (draft) => {
    document.body.classList.add('form-full-page-mode');
    
    const formMapping = {
      'form-1': 'DOC_CREATION',
      'form-2': 'DOC_APPROVAL',
      'form-3': 'ADVANCED_SERVICE_REQUEST',
      'form-4': 'TRAINING_SCHEDULE',
      'form-5': 'FILE_DELIVERY_FORM',
      'form-6': 'INCOMING_RECORDS',
      'form-7': 'ACCESS_AUTHORIZATION',
      'form-8': 'FILE_CLOSING',
      'form-9': 'RISK_ASSESSMENT',
      'form-10': 'OUTGOING_REGISTRATION',
      'form-11': 'DISCIPLINARY_CHARGE',
      'form-12': 'MASTER_LIST_DOC',
      'form-14': 'SERVICE_REQUEST',
      'form-15': 'CORRECTIVE_ACTION',
      'form-16': 'ANNUAL_AUDIT_PROGRAM',
      'form-17': 'INTERNAL_QUALITY_AUDIT',
      'form-18': 'INTERNAL_AUDIT_REPORT',
      'form-19': 'NON_CONFORMANCE_REPORT',
      'form-20': 'ROOT_CAUSE_ANALYSIS',
      'form-21': 'NC_CLEARANCE',
      'form-22': 'DISCIPLINE_WITNESS',
      'form-23': 'COMPLAINT_LOG',
      'form-24': 'COMPLAINT_APP',
      'form-25': 'COMPLAINT_RESOLUTION',
      'form-26': 'MEETING_ATTENDANCE',
      'form-27': 'DOC_DISTRIBUTION',
      'form-28': 'FILE_CODING',
      'form-29': 'DOC_RELEASE',
      'form-30': 'RECORD_DISPOSAL'
    };
    
    const correctFormId = formMapping[draft.formId] || draft.formId;
    
    const DynamicFormsWithDraft = ({ user, onBack, draftData }) => {
      return (
        <DynamicForms 
          user={user} 
          onBack={onBack}
          initialFormData={draftData.formData}
          initialFormId={correctFormId}
          initialPriority={draftData.formData.priority || 'medium'}
        />
      );
    };
    
    setSelectedComponent({
      component: DynamicFormsWithDraft,
      config: {
        user: currentUser,
        onBack: handleBackFromCustomComponent,
        draftData: draft
      },
      user: currentUser
    });
  };

  // NEW: Delete a draft
  const deleteDraft = (draftId) => {
    if (window.confirm('Are you sure you want to delete this draft?')) {
      const updatedDrafts = drafts.filter(draft => draft.id !== draftId);
      saveDrafts(updatedDrafts);
      showTempNotification('Draft deleted', 'info');
      
      if (showDraftModal) {
        setShowDraftModal(false);
      }
    }
  };

  // ✅ UPDATED: Handle edit request - redirect to original form for editing
  const handleEditRequest = (request) => {
    document.body.classList.add('form-full-page-mode');
    
    const requestId = request._id;
    const requestStatus = request.status || 'pending';
    const formId = request.formId;
    const formData = request.formData || {};
    
    console.log('📝 Editing request:', {
      requestId,
      formId,
      status: requestStatus,
      formName: request.formName
    });
    
    // Create a wrapper component that uses DynamicForms
    const DynamicFormsForEdit = ({ user, onBack, initialData }) => {
      // Handle form submission from DynamicForms
      const handleFormSubmit = async (formData, priority, formName) => {
        try {
          showTempNotification('Updating and resubmitting request...', 'info');
          console.log('📤 Updating request:', {
            requestId,
            formName,
            priority,
            formDataKeys: Object.keys(formData || {})
          });
          
          // Update the existing request with new data
          const updateUrl = `${BACKEND_URL}/requests/${requestId}/update`;
          console.log('🔗 Update URL:', updateUrl);
          
          const response = await fetch(updateUrl, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              formData: formData,
              formName: formName,
              priority: priority,
              updatedBy: {
                id: String(currentUser.id),
                name: currentUser.name,
                email: currentUser.email, // CRITICAL: Must include email
                role: currentUser.role,
                department: currentUser.department,
                subdepartment: currentUser.subdepartment
              },
              action: 'resubmit',
              status: 'pending', // Reset to pending when resubmitted
              currentSubdepartment: request.requesterSubdepartment, // Start from requester's subdepartment
              formId: formId, // Ensure formId is preserved
              requesterName: currentUser.name,
              requesterEmail: currentUser.email,
              requesterSubdepartment: currentUser.subdepartment,
              requesterDepartment: currentUser.department
            })
          });
          
          console.log('📡 Update response status:', response.status);
          
          if (!response.ok) {
            const errorText = await response.text();
            console.error('❌ Update failed with status:', response.status);
            console.error('❌ Error response:', errorText);
            throw new Error(`HTTP ${response.status}: ${errorText}`);
          }
          
          const result = await response.json();
          console.log('📦 Update response:', result);
          
          if (result.success) {
            showTempNotification('Request updated and resubmitted successfully', 'success');
            console.log('✅ Request updated successfully:', result.data);
            
            // Close the form and go back
            if (onBack) onBack();
            
            // Refresh the requests list
            if (activeTab === 'dashboard') {
              loadMyRequests('dashboard');
            } else if (activeTab === 'my-requests') {
              loadAllRequests();
            } else {
              loadMyRequests(activeTab);
            }
          } else {
            console.error('❌ Update failed:', result.message || result.error);
            throw new Error(result.message || result.error || 'Failed to update request');
          }
        } catch (error) {
          console.error('❌ Update failed:', error);
          
          // Show detailed error
          let errorMessage = error.message || 'Failed to update request';
          
          // Try to get more specific error details
          if (error.message.includes('HTTP')) {
            errorMessage = `Server error: ${error.message}`;
          } else if (error.message.includes('NetworkError')) {
            errorMessage = 'Network error: Cannot connect to server. Make sure backend is running on http://localhost:5001';
          }
          
          throw new Error(errorMessage);
        }
      };
      
      return (
        <DynamicForms 
          user={user} 
          onBack={onBack}
          onFormSubmit={handleFormSubmit}
          initialFormId={formId}
          initialFormData={initialData}
          initialPriority={request.priority || 'medium'}
          isEditing={true}
          requestId={requestId}
          originalRequest={request}
        />
      );
    };
    
    // Set the component with initial form data
    setSelectedComponent({
      component: DynamicFormsForEdit,
      config: {
        user: currentUser,
        onBack: handleBackFromCustomComponent,
        initialData: formData
      },
      user: currentUser
    });
  };

  // ✅ UPDATED: Handle view form - keep as read-only
  const handleViewForm = (request) => {
    document.body.classList.add('form-full-page-mode');
    
    const requestId = request._id;
    const requestStatus = request.status || 'pending';
    
    // Determine which action buttons to show based on status
    const showEditButton = requestStatus === 'pending' || 
                          requestStatus === 'returned' || 
                          (requestStatus && requestStatus.includes('under-'));
    
    const showCancelButton = requestStatus === 'pending';
    
    // Create a custom FormViewer wrapper for read-only view
    const FormViewerWithActions = ({ formId, formData, user, readOnly, onBack }) => {
      
      // Handle edit click - only for applicable statuses
      const handleEditClick = () => {
        document.body.classList.remove('form-full-page-mode');
        setSelectedComponent(null);
        // Navigate to edit mode using the original form
        setTimeout(() => {
          handleEditRequest(request);
        }, 100);
      };
      
      // Handle cancel request - only for pending status
      const handleCancel = () => {
        if (window.confirm('Are you sure you want to cancel this request?')) {
          handleCancelRequest(requestId).then(() => {
            document.body.classList.remove('form-full-page-mode');
            setSelectedComponent(null);
          });
        }
      };
      
      return (
        <FormViewer 
          formId={formId}
          formData={formData}
          user={user}
          readOnly={true} // Always read-only in view mode
          onBack={onBack}
          onEdit={showEditButton ? handleEditClick : undefined} // Only pass onEdit if allowed
          onCancel={showCancelButton ? handleCancel : undefined} // Only pass onCancel if allowed
          requestStatus={requestStatus}
          requestId={requestId}
        />
      );
    };
    
    setSelectedComponent({
      component: FormViewerWithActions,
      config: {
        formId: request.formId,
        formData: request.formData,
        user: currentUser,
        readOnly: true,
        onBack: handleBackFromCustomComponent
      },
      user: currentUser
    });
  };

  // ✅ Handle cancel request
  const handleCancelRequest = async (requestId) => {
    try {
      const response = await fetch(`${BACKEND_URL}/requests/${requestId}/decide`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'cancel',
          comment: 'Cancelled by requester',
          decidedBy: {
            id: String(currentUser.id),
            name: currentUser.name,
            role: currentUser.role,
            department: currentUser.department,
            subdepartment: currentUser.subdepartment
          }
        })
      });
      
      const result = await response.json();
      
      if (result.success) {
        showTempNotification('Request cancelled successfully', 'info');
        
        // Update local state immediately for better UX
        setRequests(prev => prev.filter(request => request._id !== requestId));
        
        // Update dashboard stats
        setDashboardStats(prev => ({
          ...prev,
          cancelled: prev.cancelled + 1,
          pending: prev.pending > 0 ? prev.pending - 1 : 0,
          total: prev.total
        }));
        
        // Refresh data based on current tab
        if (activeTab === 'dashboard') {
          loadMyRequests('dashboard');
        } else if (activeTab === 'my-requests') {
          loadAllRequests();
        } else {
          loadMyRequests(activeTab);
        }
        
        // Close any open modal
        if (showRequestModal) setShowRequestModal(false);
        
      } else {
        showTempNotification(result.message || 'Failed to cancel request', 'error');
      }
    } catch (error) {
      console.error('Cancel failed:', error);
      showTempNotification('Failed to cancel request', 'error');
    }
  };

  // Handle filter change
  const handleFilterChange = (filterType, value) => {
    setRequestFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  // Handle sort change
  const handleSortChange = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  // ✅ Status badge for complaints
  const getComplaintStatusBadge = (status) => {
    const statusConfig = {
      'pending': { 
        class: 'status-pending', 
        label: 'Pending', 
        emoji: '⏳' 
      },
      'in-progress': { 
        class: 'status-in-review', 
        label: 'In Progress', 
        emoji: '🔄' 
      },
      'resolved': { 
        class: 'status-completed', 
        label: 'Resolved', 
        emoji: '✅' 
      },
      'closed': { 
        class: 'status-completed', 
        label: 'Closed', 
        emoji: '🔒' 
      },
      'reopened': { 
        class: 'status-in-review', 
        label: 'Reopened', 
        emoji: '🔁' 
      }
    };

    const config = statusConfig[status] || { 
      class: 'status-default', 
      label: status || 'Unknown', 
      emoji: '📋' 
    };
    
    return (
      <span className={`status-badge ${config.class}`}>
        {config.emoji} {config.label}
      </span>
    );
  };

  // ✅ Status badge for requests
  const getStatusBadge = (status) => {
    const statusConfig = {
      'pending': { 
        class: 'status-pending', 
        label: 'Pending', 
        emoji: '⏳' 
      },
      'under-review': { 
        class: 'status-in-review', 
        label: 'Under Review', 
        emoji: '🔍' 
      },
      'processing': { 
        class: 'status-processing', 
        label: 'Processing', 
        emoji: '⚙️' 
      },
      'completed': { 
        class: 'status-completed', 
        label: 'Completed', 
        emoji: '✅' 
      },
      'rejected': { 
        class: 'status-rejected', 
        label: 'Rejected', 
        emoji: '❌' 
      },
      'cancelled': { 
        class: 'status-cancelled', 
        label: 'Cancelled', 
        emoji: '🚫' 
      },
      'returned': {
        class: 'status-returned',
        label: 'Returned',
        emoji: '↩️'
      }
    };

    const config = statusConfig[status] || { 
      class: 'status-default', 
      label: status || 'Unknown', 
      emoji: '📋' 
    };
    
    return (
      <span className={`status-badge ${config.class}`}>
        {config.emoji} {config.label}
      </span>
    );
  };

  // ✅ NEW: Notification priority badge
  const getNotificationPriorityBadge = (priority) => {
    const priorityConfig = {
      high: { class: 'notification-priority-high', label: 'High', emoji: '🔴' },
      medium: { class: 'notification-priority-medium', label: 'Medium', emoji: '🟡' },
      low: { class: 'notification-priority-low', label: 'Low', emoji: '🟢' }
    };

    const config = priorityConfig[priority] || { class: 'notification-priority-medium', label: 'Medium', emoji: '🟡' };
    
    return (
      <span className={`notification-priority-badge ${config.class}`}>
        {config.emoji} {config.label}
      </span>
    );
  };

  const getPriorityBadge = (priority) => {
    const priorityConfig = {
      urgent: { class: 'priority-urgent', label: 'Urgent', emoji: '🔴' },
      high: { class: 'priority-high', label: 'High', emoji: '🟠' },
      medium: { class: 'priority-medium', label: 'Medium', emoji: '🟡' },
      low: { class: 'priority-low', label: 'Low', emoji: '🟢' }
    };

    const config = priorityConfig[priority?.toLowerCase()] || { class: 'priority-medium', label: 'Medium', emoji: '🟡' };
    
    return (
      <span className={`priority-badge ${config.class}`}>
        {config.emoji} {config.label}
      </span>
    );
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    try {
      return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return 'Invalid Date';
    }
  };

  const formatDateShort = (date) => {
    if (!date) return 'N/A';
    try {
      return new Date(date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return 'N/A';
    }
  };

  // ✅ NEW: Format notification time (relative time)
  const formatNotificationTime = (date) => {
    if (!date) return 'N/A';
    try {
      const now = new Date();
      const notificationDate = new Date(date);
      const diffMs = now - notificationDate;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);
      
      if (diffMins < 1) {
        return 'just now';
      } else if (diffMins < 60) {
        return `${diffMins}m ago`;
      } else if (diffHours < 24) {
        return `${diffHours}h ago`;
      } else if (diffDays < 7) {
        return `${diffDays}d ago`;
      } else {
        return notificationDate.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric'
        });
      }
    } catch (e) {
      return 'N/A';
    }
  };

  // ✅ FIXED: Safe renderFieldValue function
  const renderFieldValue = (value) => {
    if (value === null || value === undefined) {
      return 'N/A';
    }
    
    if (typeof value === 'object') {
      if (value.value !== undefined && value.label !== undefined) {
        return value.label;
      }
      if (Array.isArray(value)) {
        return value.map(item => renderFieldValue(item)).join(', ');
      }
      if (Object.keys(value).length > 5) {
        return '[Complex Data]';
      }
      return JSON.stringify(value);
    }
    
    if (typeof value === 'boolean') {
      return value ? 'Yes' : 'No';
    }
    
    try {
      return value.toString();
    } catch (e) {
      return 'Invalid value';
    }
  };

  // Toggle favorite form using FormManager
  const toggleFavorite = (formId, e) => {
    FormManager.toggleFavorite(formId, favoriteForms, setFavoriteForms, showTempNotification, e);
  };

  // ✅ NEW: Filter function for recent requests
  const filterRecentRequests = useCallback((requestsList) => {
    return requestsList.filter(request => 
      request.status === 'pending' || 
      request.status === 'under-review' ||
      (request.status && request.status.includes('under-'))
    );
  }, []);

  // ✅ NEW: Notification Panel Component
  const renderNotificationPanel = () => {
    if (!showNotificationPanel) return null;

    return (
      <div className="notification-panel-overlay" onClick={() => setShowNotificationPanel(false)}>
        <div className="notification-panel" onClick={(e) => e.stopPropagation()}>
          <div className="notification-panel-header">
            <h3>
              🔔 Notifications 
              {unreadCount > 0 && (
                <span className="unread-badge">{unreadCount}</span>
              )}
            </h3>
            <div className="notification-panel-actions">
              <button 
                className="btn-icon"
                onClick={clearAllNotifications}
                disabled={notifications.length === 0 || notificationMarkingRead}
                title="Clear all notifications"
              >
                🗑️ Clear All
              </button>
              <button 
                className="btn-icon"
                onClick={() => markNotificationsAsRead()}
                disabled={unreadCount === 0 || notificationMarkingRead}
                title="Mark all as read"
              >
                📝 Mark All Read
              </button>
              <button 
                className="btn-icon close-btn"
                onClick={() => setShowNotificationPanel(false)}
                title="Close panel"
              >
                ✕
              </button>
            </div>
          </div>
          
          {notificationError && (
            <div className="notification-error">
              ⚠️ {notificationError}
            </div>
          )}
          
          <div className="notification-list">
            {notificationsLoading ? (
              <div className="notifications-loading">
                <div className="loading-spinner"></div>
                <p>Loading notifications...</p>
              </div>
            ) : notifications.length === 0 ? (
              <div className="no-notifications">
                <div className="empty-icon">📭</div>
                <h4>No notifications</h4>
                <p>You're all caught up!</p>
              </div>
            ) : (
              notifications.map(notification => (
                <div 
                  key={notification._id}
                  className={`notification-item ${notification.status === 'unread' ? 'unread' : 'read'}`}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="notification-icon">
                    {notification.type === 'request_submitted' && '📨'}
                    {notification.type === 'request_approved' && '✅'}
                    {notification.type === 'request_rejected' && '❌'}
                    {notification.type === 'request_returned' && '↩️'}
                    {notification.type === 'request_completed' && '🎉'}
                    {notification.type === 'request_forwarded' && '📤'}
                    {notification.type === 'complaint_submitted' && '📋'}
                    {notification.type === 'complaint_resolved' && '✅'}
                    {notification.type === 'system_alert' && '⚠️'}
                    {!['request_submitted', 'request_approved', 'request_rejected', 'request_returned', 'request_completed', 'request_forwarded', 'complaint_submitted', 'complaint_resolved', 'system_alert'].includes(notification.type) && '🔔'}
                  </div>
                  
                  <div className="notification-content">
                    <div className="notification-header">
                      <h4 className="notification-title">{notification.title}</h4>
                      {getNotificationPriorityBadge(notification.priority)}
                      <span className="notification-time">
                        {formatNotificationTime(notification.createdAt)}
                      </span>
                    </div>
                    
                    <p className="notification-message">{notification.message}</p>
                    
                    {notification.requestName && (
                      <div className="notification-context">
                        <span className="context-label">Request:</span>
                        <span className="context-value">{notification.requestName}</span>
                      </div>
                    )}
                    
                    {notification.approverSubdepartment && (
                      <div className="notification-context">
                        <span className="context-label">From:</span>
                        <span className="context-value">{notification.approverSubdepartment}</span>
                      </div>
                    )}
                    
                    {notification.actionLink && (
                      <div className="notification-actions">
                        <span className="action-link-hint">Click to view details →</span>
                      </div>
                    )}
                  </div>
                  
                  {notification.status === 'unread' && (
                    <div className="notification-unread-indicator"></div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  };

  // If a custom component is selected, render it as FULL PAGE
  if (selectedComponent) {
    document.body.classList.add('form-full-page-mode');
    
    const CustomComponent = selectedComponent.component;
    return (
      <div className="form-full-page-container">
        <CustomComponent 
          {...selectedComponent.config}
          user={selectedComponent.user}
          onBack={() => {
            document.body.classList.remove('form-full-page-mode');
            handleBackFromCustomComponent();
          }}
        />
      </div>
    );
  }

  // ✅ Status filter options
  const getStatusFilterOptions = () => {
    return [
      { value: 'all', label: 'All Statuses' },
      { value: 'pending', label: 'Pending' },
      { value: 'under-review', label: 'Under Review' },
      { value: 'completed', label: 'Completed' },
      { value: 'rejected', label: 'Rejected' },
      { value: 'cancelled', label: 'Cancelled' },
      { value: 'returned', label: 'Returned' }
    ];
  };

  // ✅ NEW: Notification Icon Component (to be used in your sidebar)
  const NotificationIcon = () => (
    <div className="notification-icon-wrapper" onClick={handleNotificationIconClick}>
      <div className="notification-icon-bell">
        🔔
        {unreadCount > 0 && (
          <span className="notification-badge">{unreadCount}</span>
        )}
      </div>
    </div>
  );

  // ✅ NEW: Enhanced Customer Complaint Section with complaint list
  // ✅ NEW: Enhanced Customer Complaint Section with complaint list
const renderCustomerComplaint = () => (
  <div className="dashboard-content">
    <div className="customer-complaint-header">
      <h2>📋 Customer Complaint System</h2>
      
    </div>

    <div className="complaint-section-grid">
      {/* Submit Complaint Form */}
      <div className="insa-card customer-complaint-card">
        <h3> Submit New Complaint</h3>
        
        {complaintSubmitted ? (
          <div className="complaint-success-message">
            <div className="success-icon">✅</div>
            <h3>Complaint Submitted Successfully!</h3>
            <p>{complaintSuccess}</p>
            <button 
              className="insa-btn primary"
              onClick={() => {
                setComplaintSubmitted(false);
                setCustomerComplaint('');
                loadMyComplaints(); // Refresh complaints list
              }}
            >
              Submit Another Complaint
            </button>
          </div>
        ) : (
          <form className="customer-complaint-form" onSubmit={handleSubmitComplaint}>
            {complaintError && (
              <div className="error-message">
                ⚠️ {complaintError}
              </div>
            )}
         
            <div className="complaint-form-section">
              <div className="form-group">
                <label htmlFor="customerComplaint">
                  <span className="label-icon">✍️</span>
                  Complaint Details *
                </label>
                <textarea
                  id="customerComplaint"
                  value={customerComplaint}
                  onChange={(e) => setCustomerComplaint(e.target.value)}
                  placeholder="Describe your complaint in detail. Include specific dates, times, people involved, and what you expected vs what happened."
                  rows={8}
                  required
                  className="insa-textarea"
                  disabled={complaintLoading}
                />
              </div>
            </div>
            
            <div className="complaint-form-actions">           
              <button
                type="submit"
                className="insa-btn primary submit-complaint-btn"
                disabled={complaintLoading || !customerComplaint.trim()}
              >
                {complaintLoading ? (
                  <>
                    <span className="spinner"></span>
                    Submitting...
                  </>
                ) : (
                  <>
                    <span className="submit-icon">📨</span>
                    Submit Complaint to {currentUser?.subdepartment}
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
   <br></br>
      {/* My Complaints List */}
      <div className="insa-card my-complaints-card">
        <div className="card-header">
          <h3> My Complaints ({myComplaints.length})</h3>
          <button 
            onClick={loadMyComplaints}
            className="refresh-small-btn"
            disabled={complaintsLoading}
          >
            {complaintsLoading ? '🔄' : '↻'}
          </button>
        </div>

        {complaintsLoading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Loading your complaints...</p>
          </div>
        ) : myComplaints.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h4>No complaints submitted yet</h4>
            <p>Your submitted complaints will appear here</p>
          </div>
        ) : (
          <div className="complaints-list">
            {myComplaints.slice(0, 5).map(complaint => {
              // Calculate feedback count for this complaint
              const feedbackCount = complaint.comments?.filter(comment => 
                comment.userRole !== 'requester' && !comment.isInternal
              ).length || 0;
              
              const hasUnreadFeedback = () => {
                if (!complaint.comments || complaint.comments.length === 0) return false;
                const seenKey = `seen_feedback_${complaint._id}`;
                const lastSeen = parseInt(localStorage.getItem(seenKey) || 0);
                const currentCount = feedbackCount;
                return currentCount > lastSeen;
              };
              
              return (
                <div 
                  key={complaint._id}
                  className={`complaint-item ${hasUnreadFeedback() ? 'has-unread-feedback' : ''}`}
                  onClick={() => handleComplaintClick(complaint)}
                >
                  <div className="complaint-header">
                    <div className="complaint-ref">
                      <strong>{complaint.referenceNumber}</strong>
                      {/* Feedback indicator */}
                      {feedbackCount > 0 && (
                        <span 
                          className={`feedback-indicator-small ${hasUnreadFeedback() ? 'unread' : 'read'}`}
                          title={`${feedbackCount} staff feedback(s)`}
                        >
                          💬 {feedbackCount}
                          {hasUnreadFeedback() && <span className="unread-dot"></span>}
                        </span>
                      )}
                    </div>
                    {getComplaintStatusBadge(complaint.status)}
                  </div>
                  
                  <div className="complaint-body">
                  
                    <div className="complaint-meta">
                      <div className="meta-item">
                        <span className="meta-label">Submitted:</span>
                        <span className="meta-value">{formatDateShort(complaint.createdAt)}</span>
                      </div>
                      <div className="meta-item">
                        <span className="meta-label">Assigned to:</span>
                        <span className="subdepartment-badge">{complaint.assignedToSubdepartment}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="complaint-footer">
                    <span className="view-details-link">
                      {hasUnreadFeedback() ? '📢 New feedback! Click to view →' : 'Click to view details →'}
                    </span>
                  </div>
                </div>
              );
            })}
            {myComplaints.length > 5 && (
              <div className="show-all-complaints">
                <button 
                  className="insa-btn secondary"
                  onClick={() => {
                    // Show all complaints in a modal or separate view
                    alert(`You have ${myComplaints.length} total complaints. All complaints are visible to ${currentUser?.subdepartment} sub-department and all head departments.`);
                  }}
                >
                  View All {myComplaints.length} Complaints
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  </div>
);

  // ✅ NEW: Render Notifications Tab
  const renderNotificationsTab = () => (
    <div className="dashboard-content">
      <div className="notifications-header">
        <h2>🔔 Notifications</h2>
        
      </div>

      <div className="insa-card">
        <div className="notification-controls">
          <button 
            onClick={loadNotifications}
            className="insa-btn secondary"
            disabled={notificationsLoading}
          >
            {notificationsLoading ? '🔄 Refreshing...' : '↻ Refresh'}
          </button>
          
          {notifications.length > 0 && (
            <div className="notification-bulk-actions">
              <button 
                onClick={() => markNotificationsAsRead()}
                className="insa-btn secondary"
                disabled={unreadCount === 0 || notificationMarkingRead}
              >
                {notificationMarkingRead ? '📝 Marking...' : '📝 Mark All Read'}
              </button>
              <button 
                onClick={clearAllNotifications}
                className="insa-btn danger"
                disabled={notifications.length === 0}
              >
                🗑️ Clear All
              </button>
            </div>
          )}
        </div>

        {notificationError && (
          <div className="error-message notification-error-message">
            ⚠️ {notificationError}
            <button onClick={loadNotifications} className="retry-btn">
              Retry
            </button>
          </div>
        )}

        {notificationsLoading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Loading notifications...</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h3>No notifications</h3>
            <p>You're all caught up! New notifications will appear here automatically.</p>
          </div>
        ) : (
          <div className="notifications-list-detailed">
            {notifications.map(notification => (
              <div 
                key={notification._id}
                className={`notification-detailed-item ${notification.status === 'unread' ? 'unread' : 'read'}`}
                onClick={() => handleNotificationClick(notification)}
              >
                <div className="notification-detailed-icon">
                  {notification.type === 'request_submitted' && '📨'}
                  {notification.type === 'request_approved' && '✅'}
                  {notification.type === 'request_rejected' && '❌'}
                  {notification.type === 'request_returned' && '↩️'}
                  {notification.type === 'request_completed' && '🎉'}
                  {notification.type === 'request_forwarded' && '📤'}
                  {notification.type === 'complaint_submitted' && '📋'}
                  {notification.type === 'complaint_resolved' && '✅'}
                  {notification.type === 'system_alert' && '⚠️'}
                  {!['request_submitted', 'request_approved', 'request_rejected', 'request_returned', 'request_completed', 'request_forwarded', 'complaint_submitted', 'complaint_resolved', 'system_alert'].includes(notification.type) && '🔔'}
                </div>
                
                <div className="notification-detailed-content">
                  <div className="notification-detailed-header">
                    <h4>{notification.title}</h4>
                    <div className="notification-detailed-meta">
                      {getNotificationPriorityBadge(notification.priority)}
                      <span className="notification-detailed-time">
                        {formatDate(notification.createdAt)}
                      </span>
                      {notification.status === 'unread' && (
                        <span className="unread-label">NEW</span>
                      )}
                    </div>
                  </div>
                  
                  <p className="notification-detailed-message">{notification.message}</p>
                  
                  <div className="notification-detailed-context">
                    {notification.requestName && (
                      <div className="context-item">
                        <span className="context-label">Request:</span>
                        <span className="context-value">{notification.requestName}</span>
                      </div>
                    )}
                    
                    {notification.approverSubdepartment && (
                      <div className="context-item">
                        <span className="context-label">From:</span>
                        <span className="context-value">{notification.approverSubdepartment} sub-department</span>
                      </div>
                    )}
                    
                    {notification.requesterName && (
                      <div className="context-item">
                        <span className="context-label">Requester:</span>
                        <span className="context-value">{notification.requesterName}</span>
                      </div>
                    )}
                  </div>
                  
              
{notification.actionLink ? (
  <div className="notification-detailed-actions">
    <span 
      className="action-link" 
      onClick={(e) => {
        e.stopPropagation();
        
        // Handle different types of notifications
        if (notification.type.includes('complaint') || notification.complaintId) {
          console.log('Redirecting to customer complaint tab...');
          
          // You need to pass a setActiveTab function as a prop
          // If using parent component control:
          if (window.setActiveTab) {
            window.setActiveTab('customer-complaint');
          } else if (window.parent?.setActiveTab) {
            window.parent.setActiveTab('customer-complaint');
          } else {
            // Fallback: show the complaint details directly
            if (notification.complaintId) {
              loadComplaintDetails(notification.complaintId).then(details => {
                if (details) {
                  setComplaintDetails(details);
                  setShowComplaintDetails(true);
                }
              });
            }
          }
        } else if (notification.type.includes('request') || notification.requestId) {
          // Handle request notifications
          if (notification.requestId) {
            loadRequestById(notification.requestId);
          }
        } else {
          // Default: use the action link
          window.location.href = notification.actionLink;
        }
      }}
    >
      Click to view details →
    </span>
  </div>
) : (
  // If no action link, check if we have IDs
  (notification.requestId || notification.complaintId) && (
    <div className="notification-detailed-actions">
      <span 
        className="action-link"
        onClick={(e) => {
          e.stopPropagation();
          handleNotificationClick(notification);
        }}
      >
        Click to open item →
      </span>
    </div>
  )
)}
                </div>
                
                <div className="notification-detailed-actions-side">
                  {notification.status === 'unread' && (
                    <button 
                      className="btn-icon mark-read-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        markNotificationsAsRead([notification._id]);
                      }}
                      title="Mark as read"
                    >
                      ✓
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        
        {notifications.length > 0 && (
          <div className="notification-stats">
            <p className="stats-text">
              Showing {notifications.length} notifications ({unreadCount} unread)
            </p>
            <p className="stats-note">
              Notifications automatically refresh every 30 seconds
            </p>
          </div>
        )}
      </div>
    </div>
  );

  // ✅ UPDATED: Render content based on active tab
  const renderContent = () => {
    switch(activeTab) {
      case 'notifications':
        return renderNotificationsTab();
      case 'dashboard':
        return (
          <div className="dashboard-content">
            <h2>📊 Welcome, {currentUser?.name || 'User'}!</h2>
            <p className="user-role-info">
              <strong>Sub-department:</strong> {currentUser?.subdepartment || currentUser?.department} |
              <strong> Role:</strong> {currentUser?.role}
            </p>
            
            <div className="stats-grid">
              <div className="insa-card stat-card">
                <h3>Total Requests</h3>
                <p className="stat-number">{dashboardStats.total || 0}</p>
              </div>
              <div className="insa-card stat-card status-pending">
                <h3>Pending</h3>
                <p className="stat-number">{dashboardStats.pending || 0}</p>
              </div>
              <div className="insa-card stat-card status-in-review">
                <h3>In Review</h3>
                <p className="stat-number">{dashboardStats.inReview || 0}</p>
              </div>
              <div className="insa-card stat-card status-completed">
                <h3>Completed</h3>
                <p className="stat-number">{dashboardStats.completed || 0}</p>
              </div>
              <div className="insa-card stat-card status-rejected">
                <h3>Rejected</h3>
                <p className="stat-number">{dashboardStats.rejected || 0}</p>
              </div>
            </div>
            
            {/* Recent Activity */}
            <div className="insa-card">
              <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0 }}> Recent Requests </h3>
                <button 
                  onClick={() => loadMyRequests('dashboard')}
                  className="refresh-small-btn"
                  disabled={loading}
                  style={{ marginLeft: 'auto' }}
                >
                  {loading ? '🔄' : '↻'}
                </button>
              </div>
              
              {loading ? (
                <div className="recent-requests-loading">
                  <div className="loading-spinner"></div>
                  <p>Loading active requests...</p>
                </div>
              ) : filterRecentRequests(requests).length > 0 ? (
                <div className="recent-requests">
                  {filterRecentRequests(requests).slice(0, 5).map(request => (
  <div 
    key={request._id || Math.random()}
    className="request-item"
    onClick={() => handleRequestClick(request)}
  >
    <span className={`status-indicator status-${request.status}`}></span>
    <div className="request-info">
      <div className="request-left">
        <span className="request-title">{renderFieldValue(request.formName)}</span>
        {getPriorityBadge(request.priority)}
      </div>
      <div className="request-right">
        <span className="request-subdepartment">{request.requesterSubdepartment || 'CGP'}</span>
        {getStatusBadge(request.status)}
        <span className="request-id">#{request._id?.substr(-6)}</span>
      </div>
    </div>
    {/* Remove or hide the date - it's now in a tooltip or removed */}
    <div className="request-date-tooltip" style={{display: 'none'}}>
      {formatDate(request.createdAt)}
    </div>
  </div>
))}
                  {filterRecentRequests(requests).length > 5 && (
                    <div className="show-more-link">
                      <span>... and {filterRecentRequests(requests).length - 5} more active requests</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="recent-requests-empty">
                  <div className="empty-icon">🎉</div>
                  <h4>No active requests</h4>
                  <p>All your requests are completed or you haven't submitted any yet.</p>
                </div>
              )}
            </div>
          </div>
        );
      
      case 'create-request':
        return (
          <div className="dashboard-content">
            <div className="category-groups-header">
              <h2>Select Form Category</h2>
            </div>
            
            <div className="insa-card">

              {selectedCategoryGroup === null ? (
                <div className="category-groups-container">
                  <div className="category-groups-grid">
                    {categoryGroups.map((group) => (
                      <div 
                        key={group.id}
                        className="category-group-card"
                        onClick={() => handleCategoryGroupSelect(group.id)}
                      >
                        <div className="category-group-icon">{group.icon}</div>
                        <div className="category-group-content">
                          <h4>{group.name}</h4>
                          <p className="category-group-description">{group.description}</p>
                        </div>
                        <div className="category-group-arrow">→</div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="category-forms-container">
                  <div className="category-header">
                    <button 
                      className="back-to-categories-btn"
                      onClick={() => setSelectedCategoryGroup(null)}
                    >
                      ← 
                    </button>
                    <h3>{categoryGroups.find(g => g.id === selectedCategoryGroup)?.name}</h3>
                    <div className="category-stats">
                      <span className="available-count">
                        {availableForms.filter(f => f.categoryGroup === selectedCategoryGroup && !f.comingSoon).length} Available
                      </span>
                      <span className="coming-soon-count">
                        {availableForms.filter(f => f.categoryGroup === selectedCategoryGroup && f.comingSoon).length} Coming Soon
                      </span>
                    </div>
                  </div>
                  
                  {selectedCategoryGroup !== 'general' && (
                    <div className="coming-soon-banner">
                      <div className="coming-soon-icon">🚧</div>
                      <div className="coming-soon-content">
                        <h4>Coming Soon!</h4>
                        <p>{categoryGroups.find(g => g.id === selectedCategoryGroup)?.name} are currently under development. Check back soon for updates!</p>
                      </div>
                    </div>
                  )}
                  
                  {selectedCategoryGroup === 'general' && sortedForms.length > 0 && (
                    <div className="form-controls">
                      <div className="search-filter">
                        <input
                          type="text"
                          placeholder={`Search ${categoryGroups.find(g => g.id === selectedCategoryGroup)?.name} forms...`}
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="search-input"
                          aria-label="Search forms"
                        />
                        <div className="view-toggle">
                          <button 
                            className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                            onClick={() => setViewMode('grid')}
                            aria-label="Grid view"
                          >
                            ⏹️
                          </button>
                          <button 
                            className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                            onClick={() => setViewMode('list')}
                            aria-label="List view"
                          >
                            📋
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {sortedForms.length === 0 ? (
                    <div className="empty-forms-state">
                      <div className="empty-icon">📄</div>
                      <h4>No forms found</h4>
                      <p>Try adjusting your search or check back later for new forms</p>
                    </div>
                  ) : (
                    <div className={`category-forms-${viewMode}`}>
                      {sortedForms.map(form => (
                        <div 
                          key={form.id}
                          className={`form-card ${form.comingSoon ? 'coming-soon' : 'available'}`}
                          onClick={() => handleIndividualFormSelect(form)}
                        >
                          <div className="form-header">
                            <div className="form-icon">{form.icon}</div>
                            <div className={`form-badge ${form.comingSoon ? 'coming-soon-badge' : 'available-badge'}`}>
                              {form.comingSoon ? 'Coming Soon' : 'Available Now'}
                            </div>
                            <button 
                              className={`favorite-btn ${favoriteForms.includes(form.id) ? 'favorited' : ''}`}
                              onClick={(e) => toggleFavorite(form.id, e)}
                              aria-label={favoriteForms.includes(form.id) ? 'Remove from favorites' : 'Add to favorites'}
                            >
                              {favoriteForms.includes(form.id) ? '★' : '☆'}
                            </button>
                          </div>
                          <div className="form-content">
                            <h3 className="form-name">{form.name}</h3>
                            <p className="form-description">{form.description}</p>
                            <div className="form-meta">
                              <span className="form-category">{form.category}</span>
                              {form.priorityOptions && (
                                <span className="form-priority-available">Priority Options</span>
                              )}
                            </div>
                          </div>
                          <div className="form-actions">
                            {form.comingSoon ? (
                              <button className="btn-secondary" disabled>Coming Soon</button>
                            ) : (
                              <button className="btn-primary">Start Form</button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      
      case 'my-requests':
        return (
          <div className="dashboard-content">
            <h2>📋 My Requests ({requests.length})</h2>
            

            <div className="insa-card">
              <div className="controls-row">
                <div className="search-filter">
                  <input
                    type="text"
                    placeholder="Search by form name, ID, or requester..."
                    value={requestSearchTerm}
                    onChange={(e) => setRequestSearchTerm(e.target.value)}
                    className="search-input"
                    aria-label="Search requests"
                  />
                  <button 
                    className={`filter-toggle ${showFilters ? 'active' : ''}`}
                    onClick={() => setShowFilters(!showFilters)}
                  >
                    {showFilters ? 'Hide Filters' : 'Show Filters'}
                  </button>
                  <button 
                    onClick={() => loadMyRequests('dashboard')}
                    className="refresh-small-btn emoji-btn"
                    disabled={loading}
                    title="Refresh requests"
                  >
                    {loading ? '🔄' : '↻'}
                  </button>
                </div>
              </div>

              {showFilters && (
                <div className="filters-panel">
                  <div className="filter-group">
                    <label htmlFor="status-filter">Status:</label>
                    <select 
                      id="status-filter"
                      value={requestFilters.status}
                      onChange={(e) => handleFilterChange('status', e.target.value)}
                    >
                      {getStatusFilterOptions().map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="filter-group">
                    <label htmlFor="priority-filter">Priority:</label>
                    <select 
                      id="priority-filter"
                      value={requestFilters.priority}
                      onChange={(e) => handleFilterChange('priority', e.target.value)}
                    >
                      <option value="all">All Priorities</option>
                      <option value="urgent">Urgent</option>
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                  </div>
                </div>
              )}

              {error ? (
                <div className="error-state">
                  <div className="error-icon">⚠️</div>
                  <h3>Error Loading Data</h3>
                  <p>{error}</p>
                  <button onClick={() => loadAllRequests()} className="insa-btn primary">
                    Retry
                  </button>
                </div>
              ) : loading ? (
                <div className="loading-state">
                  <div className="loading-spinner"></div>
                  <p>Loading your requests...</p>
                </div>
              ) : filteredRequests.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📨</div>
                  <h3>No requests found</h3>
                  <p>Try adjusting your filters or submit a new request</p>
                </div>
              ) : (
                <div className="requests-table-container">
                  <table className="requests-table">
                    <thead>
                      <tr>
                        <th onClick={() => handleSortChange('_id')}>
                          ID {sortBy === '_id' && (sortOrder === 'asc' ? '↑' : '↓')}
                        </th>
                        <th onClick={() => handleSortChange('formName')}>
                          Form {sortBy === 'formName' && (sortOrder === 'asc' ? '↑' : '↓')}
                        </th>
                        <th>department</th>
                        <th onClick={() => handleSortChange('priority')}>
                          Priority {sortBy === 'priority' && (sortOrder === 'asc' ? '↑' : '↓')}
                        </th>
                        <th onClick={() => handleSortChange('status')}>
                          Status {sortBy === 'status' && (sortOrder === 'asc' ? '↑' : '↓')}
                        </th>
                        <th onClick={() => handleSortChange('createdAt')}>
                          Submitted {sortBy === 'createdAt' && (sortOrder === 'asc' ? '↑' : '↓')}
                        </th>
                        <th> department</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRequests.map(request => (
                        <tr 
                          key={request._id} 
                          className={`status-${request.status} clickable-row`}
                          onClick={() => handleRequestClick(request)}
                        >
                          <td className="request-id-cell">
                            <strong>#{request._id?.substr(-6)}</strong>
                          </td>
                          <td>{renderFieldValue(request.formName)}</td>
                          <td>
                            <span className="subdepartment-badge">{request.requesterSubdepartment}</span>
                          </td>
                          <td>{getPriorityBadge(request.priority)}</td>
                          <td>{getStatusBadge(request.status)}</td>
                          <td>{formatDate(request.createdAt)}</td>
                          <td>
                            <span className="handler-info">
                              {request.currentSubdepartment || request.requesterSubdepartment || 'N/A'}
                            </span>
                          </td>
                          <td className="action-cell">
                            <div className="action-buttons-group">
                              <button 
                                className="btn-icon view-btn"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleViewForm(request);
                                }}
                                aria-label="View form details"
                                title="View Full Form"
                              >
                                📄
                              </button>
                              
                              {/* Edit button - only for pending, returned, and under-review requests */}
                              {(request.status === 'pending' || 
                                request.status === 'returned' || 
                                (request.status && request.status.includes('under-'))) && (
                                <button 
                                  className="btn-icon edit-btn"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleEditRequest(request);
                                  }}
                                  aria-label="Edit request"
                                  title="Edit Request"
                                >
                                  ✏️
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        );
      
      case 'draft':
        return (
          <div className="dashboard-content">
            <h2>📝 Drafts ({drafts.length})</h2>
            <p className="subtitle">
              Your saved forms that haven't been submitted yet
            </p>

            <div className="insa-card">
              <div className="controls-row">
                <div className="search-filter">
                  <input
                    type="text"
                    placeholder="Search drafts by form name or type..."
                    value={draftSearchTerm}
                    onChange={(e) => setDraftSearchTerm(e.target.value)}
                    className="search-input"
                    aria-label="Search drafts"
                  />
                  <button 
                    onClick={loadDrafts}
                    className="refresh-small-btn emoji-btn"
                    disabled={loading}
                    title="Refresh drafts"
                  >
                    {loading ? '🔄' : '↻'}
                  </button>
                </div>
              </div>

              {drafts.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📝</div>
                  <h3>No drafts saved</h3>
                  <p>Start creating a form in "Create Request" and save it as a draft</p>
                </div>
              ) : (
                <div className="drafts-grid">
                  {filteredDrafts.map(draft => (
                    <div 
                      key={draft.id}
                      className="draft-card"
                      onClick={() => handleDraftClick(draft)}
                    >
                      <div className="draft-header">
                        <div className="draft-icon-large">📝</div>
                        <div className="draft-actions">
                          <button 
                            className="btn-icon draft-delete-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteDraft(draft.id);
                            }}
                            aria-label="Delete draft"
                            title="Delete draft"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                      
                      <div className="draft-content">
                        <h3 className="draft-title">{draft.formName}</h3>
                        <p className="draft-type">{draft.formType}</p>
                        
                        <div className="draft-meta-info">
                          <div className="draft-meta-item">
                            <span className="meta-label">Created:</span>
                            <span className="meta-value">{formatDateShort(draft.createdAt)}</span>
                          </div>
                          <div className="draft-meta-item">
                            <span className="meta-label">Modified:</span>
                            <span className="meta-value">{formatDateShort(draft.lastModified)}</span>
                          </div>
                        </div>
                        
                        <div className="draft-preview">
                          <h4>Preview:</h4>
                          {Object.entries(draft.formData || {}).slice(0, 3).map(([key, value]) => (
                            <div key={key} className="preview-item">
                              <span className="preview-key">{key}:</span>
                              <span className="preview-value">{renderFieldValue(value)}</span>
                            </div>
                          ))}
                          {Object.keys(draft.formData || {}).length > 3 && (
                            <div className="preview-more">... and {Object.keys(draft.formData || {}).length - 3} more fields</div>
                          )}
                        </div>
                      </div>
                      
                      <div className="draft-footer">
                        <button 
                          className="btn-secondary"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteDraft(draft.id);
                          }}
                        >
                          🗑️ Delete
                        </button>
                        <button 
                          className="btn-primary"
                          onClick={(e) => {
                            e.stopPropagation();
                            continueDraft(draft);
                          }}
                        >
                          ✏️ Continue
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      
      case 'customer-complaint':
        return renderCustomerComplaint();
      
      case 'report':
        return (
          <div className="dashboard-content">
            <h2>📈 Reports & Analytics</h2>
            <p className="subtitle">
              Detailed insights and statistics for {currentUser?.subdepartment || currentUser?.department} sub-department
            </p>
      
            <div className="insa-card">
      
              {/* Summary Statistics */}
              <div className="reports-summary">
                <h3>📋 Summary Statistics</h3>
                <div className="summary-grid">
                  <div className="summary-card">
                    <div className="summary-icon">📈</div>
                    <div className="summary-content">
                      <h4>Total Requests</h4>
                      <p className="summary-number">{dashboardStats.total || 0}</p>
                      <p className="summary-subtext">All time submissions</p>
                    </div>
                  </div>
                  <div className="summary-card">
                    <div className="summary-icon">⚡</div>
                    <div className="summary-content">
                      <h4>Pending Requests</h4>
                      <p className="summary-number">{dashboardStats.pending || 0}</p>
                      <p className="summary-subtext">Awaiting action</p>
                    </div>
                  </div>
                  <div className="summary-card">
                    <div className="summary-icon">🎯</div>
                    <div className="summary-content">
                      <h4>Completed</h4>
                      <p className="summary-number">{dashboardStats.completed || 0}</p>
                      <p className="summary-subtext">Successfully processed</p>
                    </div>
                  </div>
                </div>
              </div>
      
              {/* Status Distribution Chart */}
              <div className="reports-section">
                <h3>📊 Status Distribution</h3>
                <div className="status-chart">
                  <div className="chart-container">
                    {requests.length > 0 ? (
                      <div className="chart-bars">
                        {[
                          { status: 'Pending', count: dashboardStats.pending, color: '#3498db' },
                          { status: 'In Review', count: dashboardStats.inReview, color: '#f39c12' },
                          { status: 'Completed', count: dashboardStats.completed, color: '#2ecc71' },
                          { status: 'Rejected', count: dashboardStats.rejected, color: '#e74c3c' },
                          { status: 'Cancelled', count: dashboardStats.cancelled, color: '#95a5a6' }
                        ].map((item, index) => {
                          const percentage = dashboardStats.total > 0 
                            ? Math.round((item.count / dashboardStats.total) * 100) 
                            : 0;
                          
                          return (
                            <div key={index} className="chart-bar-item">
                              <div className="bar-label">
                                <span className="bar-status">{item.status}</span>
                                <span className="bar-count">{item.count} ({percentage}%)</span>
                              </div>
                              <div className="bar-container">
                                <div 
                                  className="bar-fill"
                                  style={{
                                    width: `${percentage}%`,
                                    backgroundColor: item.color
                                  }}
                                ></div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="chart-empty">
                        <div className="empty-icon">📊</div>
                        <p>No data available for chart</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      // ✅ ADD THIS COMPONENT (right before the main return statement):

      default:
        return (
          <div className="dashboard-content">
            <h2>Welcome to Requester Portal</h2>
            <div className="insa-card">
              <p>Select an option from the sidebar to get started.</p>
            </div>
          </div>
        );
    }
  };
// ✅ ADD THIS COMPONENT (right before the main return statement):

// Complaint Details Modal Component
const ComplaintDetailsModal = () => {
  if (!showComplaintDetails || !selectedComplaint || !complaintDetails) return null;
  
  const hasStaffFeedback = complaintDetails.comments?.some(comment => 
    comment.userRole !== 'requester' && !comment.isInternal
  );
  
  const staffComments = complaintDetails.comments?.filter(comment => 
    comment.userRole !== 'requester' && !comment.isInternal
  ) || [];
  
  const requesterComments = complaintDetails.comments?.filter(comment => 
    comment.userRole === 'requester' && !comment.isInternal
  ) || [];
  
  const internalComments = complaintDetails.comments?.filter(comment => 
    comment.isInternal
  ) || [];
  
  return (
    <div className="modal-overlay" onClick={() => setShowComplaintDetails(false)}>
      <div className="modal-content complaint-details-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-header-content">
            <h3> Complaint Details</h3>
            <div className="complaint-ref-badge">
              {complaintDetails.referenceNumber || selectedComplaint._id?.toString().slice(-6)}
            </div>
          </div>
          <button 
            className="modal-close"
            onClick={() => setShowComplaintDetails(false)}
            aria-label="Close"
          >
            ×
          </button>
        </div>
        
        <div className="modal-body">
          {/* Complaint Basic Info */}
          <div className="complaint-info-section">
            <div className="info-row">
              <div className="info-label">Status:</div>
              <div className="info-value">{getComplaintStatusBadge(complaintDetails.status)}</div>
            </div>
            <div className="info-row">
              <div className="info-label">Priority:</div>
              <div className="info-value">{getPriorityBadge(complaintDetails.priority)}</div>
            </div>
            <div className="info-row">
              <div className="info-label">Submitted:</div>
              <div className="info-value">{formatDate(complaintDetails.createdAt)}</div>
            </div>
            <div className="info-row">
              <div className="info-label">Assigned To:</div>
              <div className="info-value">
                <span className="subdepartment-badge">{complaintDetails.assignedToSubdepartment}</span>
                {complaintDetails.assignedToName && (
                  <span className="staff-name"> ({complaintDetails.assignedToName})</span>
                )}
              </div>
            </div>
          </div>
          
          {/* Complaint Description */}
          <div className="complaint-description-section">
            <h4>📝 Complaint Description</h4>
            <div className="description-content">
              {complaintDetails.description || 'No description provided'}
            </div>
          </div>
          
          {/* Feedback & Comments Section */}
          <div className="comments-feedback-section">
            <div className="section-header">
              <h4>💬 Feedback & Communication
                <span className="feedback-count"> ({staffComments.length})</span>
              </h4>
             
            </div>
            
            {/* Staff Feedback */}
            {staffComments.length > 0 && (
              <div className="staff-feedback-section">
                
                <div className="staff-comments-list">
                  {staffComments.map((comment, index) => (
                    <div key={index} className="staff-comment-card">
                      <div className="comment-header">
                        <div className="comment-author-info">
                          <span className="comment-author-name">{comment.userName || 'Staff Member'}</span>
                          <span className="comment-author-role">{comment.userRole}</span>
                          <span className="comment-author-dept">{comment.userSubdepartment}</span>
                        </div>
                        <div className="comment-date">{formatCommentDate(comment.createdAt)}</div>
                      </div>
                      <div className="comment-content">
                        {comment.comment}
                      </div>
                      <div className="comment-type-badge staff-badge">
                        📢 Official Feedback
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Your Replies */}
            {requesterComments.length > 0 && (
              <div className="requester-replies-section">
                <h5 className="feedback-section-title">
                  ✍️ Your Replies
                  <span className="feedback-count"> ({requesterComments.length})</span>
                </h5>
                <div className="requester-comments-list">
                  {requesterComments.map((comment, index) => (
                    <div key={index} className="requester-comment-card">
                      <div className="comment-header">
                        <div className="comment-author-info">
                          <span className="comment-author-name">You</span>
                          <span className="comment-author-role">Requester</span>
                        </div>
                        <div className="comment-date">{formatCommentDate(comment.createdAt)}</div>
                      </div>
                      <div className="comment-content">
                        {comment.comment}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
           
          </div>
        </div>
        
        <div className="modal-footer">
          <button
            className="insa-btn secondary"
            onClick={() => {
              setShowComplaintDetails(false);
              loadMyComplaints(); // Refresh the complaints list
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// Helper function to format comment dates
const formatCommentDate = (date) => {
  if (!date) return 'N/A';
  try {
    const commentDate = new Date(date);
    const now = new Date();
    const diffMs = now - commentDate;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    
    return commentDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (e) {
    return 'N/A';
  }
};

// Request Details Modal Component
const RequestDetailsModal = () => {
  if (!showRequestDetails || !selectedRequest) return null;
  
  return (
    <div className="modal-overlay" onClick={() => setShowRequestDetails(false)}>
      <div className="modal-content request-details-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-header-content">
            <h3>📄 Request Details</h3>
            <div className="request-ref-badge">
              #{selectedRequest._id?.substr(-6)}
            </div>
          </div>
          <button 
            className="modal-close"
            onClick={() => setShowRequestDetails(false)}
            aria-label="Close"
          >
            ×
          </button>
        </div>
        
        <div className="modal-body">
          {/* Request Basic Info */}
          <div className="request-info-section">
            <div className="info-row">
              <div className="info-label">Form:</div>
              <div className="info-value">{selectedRequest.formName}</div>
            </div>
            <div className="info-row">
              <div className="info-label">Status:</div>
              <div className="info-value">{getStatusBadge(selectedRequest.status)}</div>
            </div>
            <div className="info-row">
              <div className="info-label">Priority:</div>
              <div className="info-value">{getPriorityBadge(selectedRequest.priority)}</div>
            </div>
            <div className="info-row">
              <div className="info-label">Submitted:</div>
              <div className="info-value">{formatDate(selectedRequest.createdAt)}</div>
            </div>
            <div className="info-row">
              <div className="info-label">Requester:</div>
              <div className="info-value">{selectedRequest.requesterName}</div>
            </div>
            <div className="info-row">
              <div className="info-label">Current Handler:</div>
              <div className="info-value">
                <span className="subdepartment-badge">
                  {selectedRequest.currentSubdepartment || selectedRequest.requesterSubdepartment}
                </span>
              </div>
            </div>
          </div>
          
          {/* Form Data Preview */}
          <div className="form-data-section">
            <h4>📋 Form Data</h4>
            <div className="form-data-grid">
              {selectedRequest.formData && Object.entries(selectedRequest.formData).map(([key, value]) => (
                <div key={key} className="form-data-item">
                  <div className="form-data-key">{key}:</div>
                  <div className="form-data-value">{renderFieldValue(value)}</div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Actions */}
          <div className="request-actions-section">
            <button
              className="insa-btn primary"
              onClick={() => {
                setShowRequestDetails(false);
                handleViewForm(selectedRequest);
              }}
            >
              📄 View Full Form
            </button>
            
            {/* Edit button - only for pending, returned, and under-review requests */}
            {(selectedRequest.status === 'pending' || 
              selectedRequest.status === 'returned' || 
              (selectedRequest.status && selectedRequest.status.includes('under-'))) && (
              <button
                className="insa-btn secondary"
                onClick={() => {
                  setShowRequestDetails(false);
                  handleEditRequest(selectedRequest);
                }}
              >
                ✏️ Edit Request
              </button>
            )}
            
            <button
              className="insa-btn danger"
              onClick={() => {
                if (window.confirm('Are you sure you want to cancel this request?')) {
                  handleCancelRequest(selectedRequest._id);
                  setShowRequestDetails(false);
                }
              }}
              disabled={selectedRequest.status !== 'pending'}
              title={selectedRequest.status !== 'pending' ? 'Only pending requests can be cancelled' : ''}
            >
              🚫 Cancel Request
            </button>
          </div>
        </div>
        
        <div className="modal-footer">
          <button
            className="insa-btn secondary"
            onClick={() => {
              setShowRequestDetails(false);
              // Refresh the data
              if (activeTab === 'dashboard') {
                loadMyRequests('dashboard');
              } else if (activeTab === 'my-requests') {
                loadAllRequests();
              } else {
                loadMyRequests(activeTab);
              }
            }}
          >
            Close & Refresh
          </button>
        </div>
      </div>
    </div>
  );
};
return (
  <div className="requester-dashboard">
    {/* Notification Panel */}
    {renderNotificationPanel()}
    
    {/* Modals */}
    <ComplaintDetailsModal />
    <RequestDetailsModal />
    
    {renderContent()}
  </div>
);
};

export default RequesterDashboard;