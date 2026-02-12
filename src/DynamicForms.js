import React, { useState, useEffect } from 'react';
import DocumentHeader from './components/DocumentHeader';
import FormRenderer from './components/FormRenderer';
import FormFooter from './components/FormFooter';
import { formDefinitions } from './forms/formDefinitions';
import { getFormConfig, getSidebarForms } from './forms/formConfig';
import { submitForm } from './services/formApi';
import { FormValidationService } from './forms/validationHelper.js';
import './DynamicForms.css';

const BACKEND_URL = 'http://localhost:5001/api';

// ✅ UPDATED: Added editing mode props
function DynamicForms({ 
  user, 
  onBack, 
  initialFormData, 
  initialFormId, 
  initialPriority,
  isEditing = false,
  requestId = null,
  originalRequest = null,
  onFormSubmit = null
}) {
  console.log('🔍 Props received in DynamicForms:', { 
    user, 
    initialFormData, 
    initialFormId, 
    initialPriority,
    isEditing,
    requestId,
    hasOnFormSubmit: !!onFormSubmit
  });
  
  // ✅ FIXED: Start with draft formId if provided, otherwise default
  const [currentForm, setCurrentForm] = useState(initialFormId || 'DOC_CREATION');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [formData, setFormData] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredForms, setFilteredForms] = useState([]);
  const [submissionStatus, setSubmissionStatus] = useState(null);
  const [priority, setPriority] = useState(initialPriority || 'medium');
  const [isFormLoaded, setIsFormLoaded] = useState(false);
  const [previousForm, setPreviousForm] = useState(null); // NEW: Track previous form
  
  console.log('✅ Starting with form:', currentForm, 'Editing mode:', isEditing);
  
  // **FIXED: Extract division from user data**
  const getUserDivision = () => {
    // First try to get from user.division
    if (user?.division) return user.division;
    
    // Fallback to department mapping
    if (user?.department) {
      const dept = user.department.toLowerCase();
      if (dept.includes('it')) return 'IT';
      if (dept.includes('qa')) return 'QA';
      if (dept.includes('maintenance')) return 'MAINTENANCE';
      if (dept.includes('hr')) return 'HR';
      return user.department;
    }
    
    return 'Unknown';
  };
  
  // **FIXED: Safe user object with all required fields**
  const safeUser = {
    id: user?.id || user?._id || `user_${Date.now()}`,
    name: user?.name || 'User',
    email: user?.email || '',
    role: user?.role || 'requester',
    department: user?.department || 'Unknown Department',
    division: getUserDivision()  // This will be IT, QA, MAINTENANCE, or HR
  };
  
  console.log('✅ Safe user object:', safeUser);
  
  const sidebarForms = getSidebarForms();
  const formConfig = getFormConfig(currentForm);
  const currentFormDef = formDefinitions[currentForm];

  // ✅ FIXED: Initialize form data when component mounts
  useEffect(() => {
    console.log('🔄 Initializing form data...', {
      hasInitialData: !!initialFormData,
      initialFormId,
      isEditing
    });
    
    // Initialize form data from initialFormData if provided
    if (initialFormData && Object.keys(initialFormData).length > 0) {
      console.log('📝 Setting initial form data:', initialFormData);
      setFormData(initialFormData);
      
      // Set priority from initial data if available
      if (initialFormData.priority) {
        setPriority(initialFormData.priority);
      } else if (initialPriority) {
        setPriority(initialPriority);
      }
    } else {
      // Start with empty form data
      setFormData({});
      setPriority('medium');
    }
    
    setIsFormLoaded(true);
  }, []); // Only run once on mount

  // ✅ FIXED: Reset form when switching forms (but not when in editing mode)
  useEffect(() => {
    if (!isEditing) {
      // Only reset if we're NOT in editing mode and NOT loading from initial data
      const shouldReset = currentForm !== initialFormId;
      
      if (shouldReset && isFormLoaded) {
        console.log('🔄 Resetting form for new form selection:', currentForm);
        setFormData({});
        setSubmissionStatus(null);
        setPriority('medium');
      }
    }
  }, [currentForm, initialFormId, isEditing, isFormLoaded]);

  // ✅ NEW: Clear validation errors when switching forms
  useEffect(() => {
    // If form is changing (not initial load or same form)
    if (previousForm && previousForm !== currentForm) {
      console.log(`🔄 Switching from ${previousForm} to ${currentForm} - clearing validation errors`);
      
      // Clear ALL validation errors from DOM
      FormValidationService.clearErrors();
      
      // Also clear any custom modal that might be open
      const validationModal = document.getElementById('validation-error-modal');
      if (validationModal) validationModal.remove();
      
      // Clear any browser alerts (can't close programmatically, but we can note it)
      console.log('🗑️ Cleared validation errors for previous form');
    }
    
    // Update previous form tracker
    setPreviousForm(currentForm);
  }, [currentForm]); // Run when currentForm changes

  // ✅ NEW: Function to handle form switching with error cleanup
  const handleFormSwitch = (formId) => {
    // Don't switch if already on this form
    if (currentForm === formId) return;
    
    console.log(`🔄 Switching from ${currentForm} to ${formId}`);
    
    // Clear validation errors before switching
    FormValidationService.clearErrors();
    
    // Clear submission status
    setSubmissionStatus(null);
    
    // Reset priority
    setPriority('medium');
    
    // Clear form data if not in editing mode
    if (!isEditing) {
      setFormData({});
    }
    
    // Switch to new form
    setCurrentForm(formId);
  };

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredForms(sidebarForms);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = sidebarForms.filter(form => 
        form.title.toLowerCase().includes(query) ||
        form.code.toLowerCase().includes(query)
      );
      setFilteredForms(filtered);
    }
  }, [searchQuery, sidebarForms]);

  // Handle priority change from FormFooter
  const handlePriorityChange = (newPriority) => {
    console.log('📊 Priority changed to:', newPriority);
    setPriority(newPriority);
    
    // Update formData with priority
    setFormData(prev => ({
      ...prev,
      priority: newPriority
    }));
  };

  // Handle field change
  const handleFieldChange = (fieldName, value) => {
    console.log('✏️ Field changed:', fieldName, '=', value);
    
    // Clear error for this field if user is fixing it
    if (FormValidationService) {
      // Try to find and clear the error for this field
      const fieldElement = document.querySelector(`[name="${fieldName}"]`);
      if (fieldElement && fieldElement.classList.contains('field-error')) {
        fieldElement.classList.remove('field-error');
        
        // Remove error message if exists
        const errorMessage = fieldElement.nextElementSibling;
        if (errorMessage && errorMessage.classList.contains('error-message')) {
          errorMessage.remove();
        }
      }
    }
    
    setFormData(prev => ({
      ...prev,
      [fieldName]: value
    }));
  };

  // Pass this handler to FormRenderer
  const handleFormDataUpdate = (updatedData) => {
    setFormData(updatedData);
  };

  // NEW: Save as draft function (disabled in edit mode)
  const handleSaveDraft = async () => {
    if (isEditing) {
      alert('Cannot save as draft while editing an existing request. Use "Update and Resubmit" instead.');
      return;
    }
    
    if (!user) {
      alert('Please login first to save draft');
      return;
    }
    
    // Check if form has data
    if (Object.keys(formData).length === 0) {
      alert('Please fill some data before saving as draft');
      return;
    }
    
    setIsSavingDraft(true);
    
    try {
      console.log('💾 Saving draft for:', safeUser.email);
      
      // Get form info
      const formName = currentFormDef?.formName || formConfig?.formName || 'Form';
      const formType = currentFormDef?.formType || 'general';
      
      // Create draft object
      const draft = {
        id: `draft_${Date.now()}`,
        formId: currentForm,
        formName: formName,
        formType: formType,
        formData: {
          ...formData,
          priority: priority
        },
        createdAt: new Date().toISOString(),
        lastModified: new Date().toISOString(),
        user: {
          email: safeUser.email,
          name: safeUser.name,
          division: safeUser.division
        }
      };
      
      // Save to localStorage
      const userDraftsKey = `insa_drafts_${safeUser.email}`;
      const existingDrafts = localStorage.getItem(userDraftsKey);
      let drafts = [];
      
      if (existingDrafts) {
        try {
          drafts = JSON.parse(existingDrafts);
        } catch (error) {
          console.error('Error parsing existing drafts:', error);
        }
      }
      
      // Check if draft with same form already exists
      const existingDraftIndex = drafts.findIndex(d => 
        d.formId === currentForm && 
        JSON.stringify(d.formData) === JSON.stringify(draft.formData)
      );
      
      if (existingDraftIndex !== -1) {
        // Update existing draft
        drafts[existingDraftIndex] = draft;
      } else {
        // Add new draft
        drafts.push(draft);
      }
      
      localStorage.setItem(userDraftsKey, JSON.stringify(drafts));
      
      console.log('✅ Draft saved successfully:', draft.id);
      
      // Show success notification
      setSubmissionStatus({
        type: 'success',
        title: '💾 Draft Saved!',
        message: 'Your form has been saved as a draft.',
        details: [
          `Form: ${formName}`,
          `Draft ID: ${draft.id.substr(-8)}`,
          `Saved to: Your Drafts folder`,
          `You can continue editing from the Drafts tab`
        ]
      });
      
      // Clear form data after saving
      setFormData({});
      setPriority('medium');
      
      // Auto-close notification after 3 seconds
      setTimeout(() => {
        setSubmissionStatus(null);
        if (onBack) {
          onBack();
        }
      }, 3000);
      
    } catch (error) {
      console.error('❌ Error saving draft:', error);
      setSubmissionStatus({
        type: 'error',
        title: '❌ Draft Save Failed',
        message: 'Failed to save draft',
        details: ['Please try again or contact support.']
      });
    } finally {
      setIsSavingDraft(false);
    }
  };

  // ✅ UPDATED: Handle form submission for both new forms and editing WITH VALIDATION
  const handleFormSubmit = async () => {
    if (!user) {
      alert('❌ Please login first');
      return;
    }
    
    // Check if form has data
    if (Object.keys(formData).length === 0) {
      alert('❌ Please fill the form before submitting');
      return;
    }
    
    // 🔴 NEW: Validate form before submission
    if (currentFormDef?.validation) {
      console.log('🔍 Running form validation for:', currentForm);
      
      // Clear previous errors first
      FormValidationService.clearErrors();
      
      const validationResult = FormValidationService.validate(formData, currentFormDef);
      
      if (!validationResult.isValid) {
        console.log('❌ Validation failed:', validationResult.errors);
        
        // Build detailed error message
        let errorMessage = '❌ Please fix the following errors:\n\n';
        
        // Add form-level errors
        if (validationResult.errors.formLevel) {
          validationResult.errors.formLevel.forEach(msg => {
            errorMessage += `• ${msg}\n`;
          });
        }
        
        // Add field errors
        Object.entries(validationResult.errors).forEach(([fieldName, message]) => {
          if (fieldName !== 'formLevel') {
            const label = FormValidationService.getFieldLabel(fieldName, currentFormDef);
            errorMessage += `• ${label || fieldName}: ${message}\n`;
          }
        });
        
        // Show error count
        const errorCount = validationResult.errorCount;
        errorMessage += `\n⚠️ Total errors: ${errorCount}`;
        
        // Show error alert
        alert(errorMessage);
        
        // Highlight errors in UI
        FormValidationService.highlightErrors(validationResult.errors, currentFormDef);
        
        // Scroll to first error field
        setTimeout(() => {
          const firstErrorField = document.querySelector('.field-error');
          if (firstErrorField) {
            firstErrorField.scrollIntoView({ 
              behavior: 'smooth', 
              block: 'center' 
            });
            firstErrorField.focus();
          }
        }, 100);
        
        return; // Stop submission if validation fails
      } else {
        console.log('✅ Form validation passed');
      }
    } else {
      console.warn(`⚠️ No validation configuration found for form: ${currentForm}`);
    }
    
    setIsSubmitting(true);
    setSubmissionStatus(null);
    
    try {
      console.log(`📤 Submitting form for ${safeUser.name} (${safeUser.division})`);
      console.log('🏢 Division:', safeUser.division);
      console.log('📧 Email:', safeUser.email);
      console.log('📊 Priority:', priority);
      console.log('✏️ Editing mode:', isEditing);
      console.log('📝 Request ID:', requestId);
      console.log('📋 Form data to submit:', formData);
      
      // If we're editing and have an onFormSubmit prop, use that
      if (isEditing && requestId && onFormSubmit) {
        console.log('🔄 Using edit mode submission handler');
        
        // Prepare form data for editing
        const editFormData = {
          ...formData,
          priority: priority // Use the selected priority
        };
        
        // Call the onFormSubmit prop with the form data
        await onFormSubmit(editFormData, priority, formConfig?.formName || 'Form');
        
        // No need to show success here - the parent component will handle it
        return;
      }
      
      // Original submission logic for new forms
      console.log('🆕 Creating new request');
      
      // ✅ STEP 1: Verify user exists in backend
      console.log('🔍 Verifying user in backend...');
      
      // CORRECT ENDPOINT: /api/users/:email
      const userCheckResponse = await fetch(`http://localhost:5001/api/users/${safeUser.email}`);
      
      if (!userCheckResponse.ok) {
        throw new Error(`Backend not responding. Status: ${userCheckResponse.status}`);
      }
      
      const userResult = await userCheckResponse.json();
      
      if (!userResult.success) {
        console.error('❌ User not found in backend:', safeUser.email);
        throw new Error(`User ${safeUser.email} not found in system.`);
      }
      
      console.log('✅ User verified in backend:', userResult.data);
      
      // ✅ STEP 2: Get the REAL user ID from backend
      const realUserId = userResult.data.id || userResult.data._id;
      
      if (!realUserId) {
        throw new Error('Could not get user ID from backend');
      }
      
      // ✅ STEP 3: Prepare submission data with priority from state
      const formSubmission = {
        formId: currentForm,
        formName: currentFormDef?.formName || formConfig?.formName || 'Form',
        formType: currentFormDef?.formType || 'general',
        formData: {
          ...formData,
          priority: priority // Use the selected priority
        },
        priority: priority, // Also include at root level for easy access
        user: {
          id: realUserId,  // ✅ Correct MongoDB ID
          name: safeUser.name,
          email: safeUser.email,
          role: safeUser.role,
          division: safeUser.division,
          department: safeUser.department
        }
      };
      
      console.log('📦 Form submission payload:', JSON.stringify(formSubmission, null, 2));
      
      // ✅ STEP 4: Submit to backend using your API function
      const result = await submitForm(formSubmission);
      
      if (result.success) {
        console.log('✅ Submission successful:', result);
        
        // NEW: Remove any draft of this form after successful submission
        const userDraftsKey = `insa_drafts_${safeUser.email}`;
        const existingDrafts = localStorage.getItem(userDraftsKey);
        if (existingDrafts) {
          const drafts = JSON.parse(existingDrafts);
          const updatedDrafts = drafts.filter(d => d.formId !== currentForm);
          localStorage.setItem(userDraftsKey, JSON.stringify(updatedDrafts));
        }
        
        setSubmissionStatus({
          type: 'success',
          title: '✅ Form Submitted Successfully!',
          message: `Your request has been submitted to the ${safeUser.division} workflow system.`,
          details: [
            `Form: ${result.data?.formName || formSubmission.formName}`,
            `Status: Pending (will appear in your Recent Requests)`,
            `Request ID: #${result.data?._id?.substr(-6) || 'N/A'}`,
            `Priority: ${result.data?.priority || formSubmission.priority}`,
            `Submitted to: ${safeUser.division} Division`
          ],
          requestId: result.data?._id
        });
        
        // Auto-return to dashboard after 3 seconds
        setTimeout(() => {
          if (onBack) {
            onBack();
          }
        }, 3000);
        
      } else {
        console.error('❌ Submission failed:', result.error);
        setSubmissionStatus({
          type: 'error',
          title: '❌ Submission Failed',
          message: result.error || 'Failed to submit form',
          details: ['Please check your connection and try again.']
        });
      }
    } catch (error) {
      console.error('🚨 Error during submission:', error);
      setSubmissionStatus({
        type: 'error',
        title: '🚨 Submission Error',
        message: error.message || 'An unexpected error occurred',
        details: [
          'Please check:',
          '1. Backend server is running (http://localhost:5001)',
          '2. Database has users (check http://localhost:5001/api/users)',
          '3. User email matches exactly'
        ]
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // ✅ UPDATED: Clear errors when canceling
  const handleCancel = () => {
    // Clear validation errors
    FormValidationService.clearErrors();
    
    // Clear any custom modal
    const validationModal = document.getElementById('validation-error-modal');
    if (validationModal) validationModal.remove();
    
    if (Object.keys(formData).length > 0) {
      if (window.confirm('Cancel changes? You can save as draft first if you want to keep your progress.')) {
        setFormData({});
        setSubmissionStatus(null);
        setPriority('medium'); // Reset priority
      }
    } else if (onBack) {
      onBack();
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
  };

  // **FIXED: Get approver info based on division**
  const getApproverInfo = () => {
    switch(safeUser.division) {
      case 'IT':
        return { name: 'Selam (IT Approver)', email: 'selam.it@insa.gov.et' };
      case 'QA':
        return { name: 'Mark (QA Approver)', email: 'mark@insa.gov.et' };
      case 'MAINTENANCE':
        return { name: 'Tizita (Maintenance Approver)', email: 'tizita@insa.gov.et' };
      case 'HR':
        return { name: 'Demeke (HR Approver)', email: 'demeke@insa.gov.et' };
      default:
        return { name: 'Division Approver', email: 'approver@insa.gov.et' };
    }
  };

  const approverInfo = getApproverInfo();

  // **NEW: Render submission status**
  const renderSubmissionStatus = () => {
    if (!submissionStatus) return null;
    
    const isSuccess = submissionStatus.type === 'success';
    const isDraft = submissionStatus.title?.includes('Draft');
    
    return (
      <div className={`submission-status ${submissionStatus.type}`}>
        <div className="status-header">
          <div className="status-icon">
            {isDraft ? '💾' : (isSuccess ? '✅' : '❌')}
          </div>
          <h3>{submissionStatus.title}</h3>
        </div>
        
        <div className="status-body">
          <p>{submissionStatus.message}</p>
          
          {submissionStatus.details && submissionStatus.details.length > 0 && (
            <div className="status-details">
              <h4>Details:</h4>
              <ul>
                {submissionStatus.details.map((detail, index) => (
                  <li key={index}>{detail}</li>
                ))}
              </ul>
            </div>
          )}
          
          <div className="status-actions">
            {isSuccess || isDraft ? (
              <>
                <p className="auto-close">⏱️ Returning to dashboard in 3 seconds...</p>
                <button 
                  className="btn-secondary"
                  onClick={() => onBack && onBack()}
                >
                  ← Return to Dashboard Now
                </button>
              </>
            ) : (
              <button 
                className="btn-primary"
                onClick={() => setSubmissionStatus(null)}
              >
                Try Again
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Get priority emoji for display
  const getPriorityEmoji = (priorityLevel) => {
    switch(priorityLevel) {
      case 'urgent': return '🔴';
      case 'high': return '🟠';
      case 'medium': return '🟡';
      case 'low': return '🟢';
      default: return '🟡';
    }
  };

  // ✅ NEW: Get submit button text based on mode
  const getSubmitButtonText = () => {
    if (isSubmitting) return "⏳ Submitting...";
    
    if (isEditing) {
      return `✏️ Update and Resubmit to ${safeUser.division} Division`;
    }
    
    return `📤 Submit to ${safeUser.division} Division`;
  };

  // ✅ NEW: Get submit button icon based on mode
  const getSubmitButtonIcon = () => {
    if (isSubmitting) return "⏳";
    if (isEditing) return "✏️";
    return "📤";
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-header">
          <button 
            className="back-button"
            onClick={() => onBack && onBack()}
          >
            ← Back to Dashboard
          </button>
        </div>
        
        {/* UPDATED SEARCH COMPONENT WITH NEW CLASS NAMES */}
        <div className="forms-search-container">
          <div className="forms-search-wrapper">
            <span className="forms-search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search forms..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="forms-search-input"
            />
            {searchQuery && (
              <button 
                className="forms-search-clear"
                onClick={clearSearch}
              >
                ✕
              </button>
            )}
          </div>
        </div>
        
        <div className="form-selector">
          <div className="form-buttons">
            {(searchQuery ? filteredForms : sidebarForms).map((form) => (
              <button 
                key={form.id}
                className={`sidebar-button ${currentForm === form.id ? 'active' : ''}`}
                onClick={() => handleFormSwitch(form.id)} // ✅ Use new handler
                disabled={isEditing} // Disable form switching in edit mode
              >
                <span className="button-icon">{form.icon}</span>
                <div className="button-content">
                  <div className="button-title">{form.title}</div>
                  <div className="button-code">{form.code}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="system-info">
            <p><strong>📄 Form:</strong> {formConfig?.formName || 'N/A'}</p>
            <p><strong>👤 User:</strong> {safeUser.name} ({safeUser.division})</p>
            {isEditing && (
              <div className="editing-mode-info">
                <p><strong>✏️ Mode:</strong> Editing Request</p>
                <p><strong>📋 Request ID:</strong> #{requestId?.substr(-6)}</p>
              </div>
            )}
          </div>
        </div>
      </aside>

      <main className="main-content">
        <div className="form-container">
          <DocumentHeader
            docTitle={formConfig?.docTitle || 'Form'}
            docNo={formConfig?.docNo || 'N/A'}
            issueNo={formConfig?.issueNo || '1'}
            pageInfo={formConfig?.pageInfo || 'Page 1 of 1'}
          />
          
          <div className="form-content">
            {/* Show editing mode banner */}
            {isEditing && (
              <div className="editing-banner">
                <div className="editing-banner-icon">✏️</div>
                <div className="editing-banner-content">
                  <h3>Editing Request #{requestId?.substr(-6)}</h3>
                  {originalRequest?.status && (
                    <p className="original-status">
                      <strong>Original Status:</strong> {originalRequest.status}
                    </p>
                  )}
                </div>
              </div>
            )}
            
            {/* Show submission status or form */}
            {submissionStatus ? (
              renderSubmissionStatus()
            ) : (
              <>
                {/* Form Renderer */}
                {currentFormDef ? (
                  <FormRenderer
                    formDefinition={currentFormDef}
                    formData={formData}
                    setFormData={handleFormDataUpdate}
                    isEditing={isEditing} // Pass isEditing prop to FormRenderer
                  />
                ) : (
                  <div className="form-error">
                    <p>⚠️ Form configuration not found. Please select another form.</p>
                    <p>Current form ID: {currentForm}</p>
                  </div>
                )}
                
                {/* Form Footer with Priority Selector and Save Draft */}
                <FormFooter
                  onCancel={handleCancel}
                  onSubmit={handleFormSubmit}
                  onSaveDraft={isEditing ? undefined : handleSaveDraft} // Disable save draft in edit mode
                  isSubmitting={isSubmitting}
                  isDraftSaving={isSavingDraft}
                  submitText={getSubmitButtonText()}
                  submitIcon={getSubmitButtonIcon()}
                  cancelText="← Cancel"
                  priority={priority}
                  onPriorityChange={handlePriorityChange}
                  showSaveDraft={!isEditing} // Hide save draft in edit mode
                />
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default DynamicForms;