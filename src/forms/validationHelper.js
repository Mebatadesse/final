// Reusable validation functions
export const validateRequired = (value) => {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim() !== '';
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === 'object') return Object.keys(value).length > 0;
  return true;
};

export const validateEmail = (email) => {
  if (!email) return true;
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validatePhone = (phone) => {
  if (!phone) return true;
  const re = /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]*$/;
  return re.test(phone);
};

export const validateDate = (date) => {
  if (!date) return true;
  const d = new Date(date);
  return d instanceof Date && !isNaN(d);
};

export const validateNumber = (num) => {
  if (num === null || num === undefined || num === '') return true;
  return !isNaN(parseFloat(num)) && isFinite(num);
};

// Validation service that works with embedded validation
export class FormValidationService {
  /**
   * Validate form data against form definition's validation rules
   */
  static validate(formData, formDefinition) {
    const errors = {};
    
    if (!formDefinition || !formDefinition.validation) {
      return { isValid: true, errors: {} };
    }
    
    const { validation } = formDefinition;
    
    // 1. Check required fields
    if (validation.requiredFields) {
      validation.requiredFields.forEach(fieldName => {
        const value = formData[fieldName];
        if (!validateRequired(value)) {
          const label = this.getFieldLabel(fieldName, formDefinition);
          errors[fieldName] = `❌ ${label || fieldName} is required`;
        }
      });
    }
    
    // 2. Check custom rules
    if (validation.customRules) {
      validation.customRules.forEach(rule => {
        let isValid = true;
        
        if (rule.field) {
          // Field-specific rule
          const value = formData[rule.field];
          isValid = rule.validate(value, formData);
        } else {
          // Form-level rule
          isValid = rule.validate(formData);
        }
        
        if (!isValid) {
          let message = rule.message;
          
          // Handle function messages
          if (typeof message === 'function') {
            if (rule.field) {
              message = message(formData[rule.field], formData);
            } else {
              message = message(formData);
            }
          }
          
          if (rule.field) {
            errors[rule.field] = message;
          } else {
            errors.formLevel = errors.formLevel || [];
            errors.formLevel.push(message);
          }
        }
      });
    }
    
    // 3. Check field-specific validators
    if (validation.fieldValidators) {
      Object.entries(validation.fieldValidators).forEach(([fieldName, validators]) => {
        const value = formData[fieldName];
        
        // Skip if field is empty and not required
        if (!validateRequired(value) && !validation.requiredFields?.includes(fieldName)) {
          return;
        }
        
        // Run all validators for this field
        for (const validator of validators) {
          if (!validator.validate(value, formData)) {
            let message = validator.message;
            
            // Handle function messages
            if (typeof message === 'function') {
              message = message(value, formData);
            }
            
            errors[fieldName] = message;
            break;
          }
        }
      });
    }
    
    return {
      isValid: Object.keys(errors).length === 0 && (!errors.formLevel || errors.formLevel.length === 0),
      errors,
      errorCount: Object.keys(errors).length + (errors.formLevel?.length || 0)
    };
  }
  
  /**
   * Get field label from form definition
   */
  static getFieldLabel(fieldName, formDefinition) {
    for (const section of formDefinition.sections || []) {
      for (const row of section.rows || []) {
        // Check standard rows
        if (row.name === fieldName) {
          return row.label || fieldName;
        }
        
        // Check closed-file-layout fields
        if (row.type === 'closed-file-layout') {
          // Check main fields
          const mainField = row.fields?.find(f => f.name === fieldName);
          if (mainField) return mainField.label || fieldName;
          
          // Check footer fields
          const footerField = row.footer?.find(f => f.name === fieldName);
          if (footerField) return footerField.label || fieldName;
        }
        
        // Check auth-table rows
        if (row.type === 'auth-table' && row.name === fieldName) {
          return row.label || 'Authorization Table';
        }
        
        // Check schedule-table rows
        if (row.type === 'schedule-table' && row.name === fieldName) {
          return row.label || 'Training Schedule';
        }
        
        // Check records-table rows
        if (row.type === 'records-table' && row.name === fieldName) {
          return row.label || 'Incoming Records';
        }
        
        // Check log-table rows
        if (row.type === 'log-table' && row.name === fieldName) {
          return row.label || 'Delivery Log';
        }
        
        // Check grid rows
        if (row.type === 'grid-row' || row.type === 'footer-row') {
          const cell = row.cells?.find(cell => cell.name === fieldName);
          if (cell) return cell.label || fieldName;
        }
        
        // Check marker group
        if (row.type === 'marker-group') {
          const option = row.options?.find(opt => opt.name === fieldName);
          if (option) return option.label || fieldName;
        }

        // Check risk-assessment rows
        if (row.type === 'risk-assessment' && row.name === fieldName) {
          return row.label || 'Risk Assessment';
        }

        // Check incoming-reg-table rows
        if (row.type === 'incoming-reg-table' && row.name === fieldName) {
          return row.label || 'Outgoing Registration Table';
        }

        // Check form11-disciplinary rows
        if (row.type === 'form11-disciplinary' && row.name === fieldName) {
          return row.label || 'Disciplinary Case';
        }

        // Check doc-register-table rows
        if (row.type === 'doc-register-table' && row.name === fieldName) {
          return row.label || 'Approved Document Register';
        }

        // Check service request form fields
if (row.type === 'grid-row' && row.cells) {
  const cell = row.cells.find(cell => cell.name === fieldName);
  if (cell) return cell.label || fieldName;
}
      }
    }
    
    return fieldName;
  }
  
  /**
   * Highlight errors in the UI
   */
  static highlightErrors(errors, formDefinition = null) {
    console.log('🔍 Highlighting errors:', errors);
    
    // Clear previous errors
    document.querySelectorAll('.field-error').forEach(el => {
      el.classList.remove('field-error');
    });
    
    document.querySelectorAll('.error-message').forEach(el => {
      el.remove();
    });
    
    document.querySelectorAll('.form-level-error').forEach(el => {
      el.remove();
    });
    
    document.querySelectorAll('.table-error-banner').forEach(el => {
      el.remove();
    });
    
    document.querySelectorAll('.schedule-error-banner').forEach(el => {
      el.remove();
    });
    
    document.querySelectorAll('.records-error-banner').forEach(el => {
      el.remove();
    });
    
    document.querySelectorAll('.auth-error-banner').forEach(el => {
      el.remove();
    });
    
    document.querySelectorAll('.closing-error-banner').forEach(el => {
      el.remove();
    });
    
    // Add form-level errors
    if (errors.formLevel && errors.formLevel.length > 0) {
      const formContainer = document.querySelector('.form-content') || document.body;
      const errorBox = document.createElement('div');
      errorBox.className = 'form-level-error';
      errorBox.style.cssText = `
        background-color: #f8d7da;
        color: #721c24;
        border: 1px solid #f5c6cb;
        border-radius: 4px;
        padding: 12px 16px;
        margin-bottom: 20px;
        font-size: 14px;
        white-space: pre-line;
      `;
      
      let errorContent = '';
      errors.formLevel.forEach(errorMessage => {
        errorContent += `• ${errorMessage}\n`;
      });
      
      errorBox.textContent = errorContent.trim();
      
      // Insert at the beginning
      if (formContainer.firstChild) {
        formContainer.insertBefore(errorBox, formContainer.firstChild);
      } else {
        formContainer.appendChild(errorBox);
      }
    }
    
    // Add field errors
    Object.keys(errors).forEach(fieldName => {
      if (fieldName === 'formLevel') return;
      
      // Special handling for schedule table fields
      if (fieldName.startsWith('session_')) {
        this.highlightScheduleErrors(errors, formDefinition);
        return;
      }
      
      // Special handling for authorization table
      if (fieldName === 'authorizationTable') {
        this.highlightAuthErrors(errors[fieldName], fieldName);
        return;
      }
      
      // Special handling for incoming records table
      if (fieldName === 'incomingRecords') {
        this.highlightRecordsErrors(errors[fieldName], fieldName);
        return;
      }
      
      // Special handling for delivery log table
      if (fieldName === 'deliveryLog') {
        this.highlightTableErrors(errors[fieldName], 'deliveryLog');
        return;
      }
      
      // Special handling for file closing form errors
      if (['closingReason', 'authorizedBy', 'dateClosed', 'successiveFileNo', 'custodianName', 'custodianSignature'].includes(fieldName)) {
        this.highlightClosingFormErrors(errors, formDefinition);
        return;
      }

      // Special handling for risk assessment table
      if (fieldName === 'risk_assessment') {
        this.highlightRiskErrors(errors[fieldName], fieldName);
        return;
      }

      // Special handling for outgoing registration table
      if (fieldName === 'incomingRecords' && formDefinition?.formId === 'OUTGOING_REGISTRATION') {
        this.highlightOutgoingRecordsErrors(errors[fieldName], fieldName);
        return;
      }

      // Special handling for disciplinary case form
      if (fieldName === 'disciplinary_case') {
        this.highlightDisciplinaryErrors(errors[fieldName], fieldName);
        return;
      }

      // Special handling for approved document register
      if (fieldName === 'approvedDocs') {
        this.highlightDocumentRegisterErrors(errors[fieldName], fieldName);
        return;
      }
      
      const field = document.querySelector(`[name="${fieldName}"]`);
      if (field) {
        field.classList.add('field-error');
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = errors[fieldName];
        errorDiv.style.cssText = `
          color: #dc3545;
          font-size: 0.875rem;
          margin-top: 0.25rem;
          padding-left: 0.5rem;
          white-space: pre-line;
        `;
        
        field.parentNode.insertBefore(errorDiv, field.nextSibling);
      }
    });
  }
  
  /**
   * Highlight file closing form errors
   */
  static highlightClosingFormErrors(errors, formDefinition) {
    const closedFileContainer = document.querySelector('.closed-file-layout') || 
                               document.querySelector('[type="closed-file-layout"]') ||
                               document.querySelector('.form-content');
    
    if (closedFileContainer) {
      // Remove existing banner
      const existingBanner = closedFileContainer.querySelector('.closing-error-banner');
      if (existingBanner) existingBanner.remove();
      
      // Create error messages for closing form fields
      let errorMessages = [];
      const fieldLabels = {
        'closingReason': 'Closing Reason',
        'authorizedBy': 'Authorized By',
        'dateClosed': 'Date Closed',
        'successiveFileNo': 'Successive File Number',
        'custodianName': 'Custodian Name',
        'custodianSignature': 'Custodian Signature'
      };
      
      Object.keys(errors).forEach(fieldName => {
        if (fieldLabels[fieldName]) {
          errorMessages.push(`• ${fieldLabels[fieldName]}: ${errors[fieldName]}`);
        }
      });
      
      if (errorMessages.length > 0) {
        const banner = document.createElement('div');
        banner.className = 'closing-error-banner';
        banner.innerHTML = `
          <div style="display: flex; align-items: center; gap: 8px; padding: 12px;">
            <span style="color: #dc3545; font-size: 18px;">⚠️</span>
            <div style="flex: 1;">
              <strong style="display: block; margin-bottom: 4px; color: #721c24;">File Closing Form Errors:</strong>
              <div style="color: #721c24; white-space: pre-line;">${errorMessages.join('\n')}</div>
            </div>
          </div>
        `;
        banner.style.cssText = `
          background-color: #f8d7da;
          border: 1px solid #f5c6cb;
          border-radius: 4px;
          margin-bottom: 16px;
        `;
        
        closedFileContainer.insertBefore(banner, closedFileContainer.firstChild);
      }
    }
  }
  
  /**
   * Highlight authorization table errors
   */
  static highlightAuthErrors(errorMessage, tableType = 'authorizationTable') {
    const table = document.querySelector(`[name="${tableType}"]`) || 
                  document.querySelector('[type="auth-table"]') ||
                  document.querySelector('.auth-table') ||
                  document.querySelector('.insa-table') ||
                  document.querySelector('table');
    
    if (table) {
      table.style.border = '2px solid #dc3545';
      
      const container = table.parentElement;
      
      // Remove existing banner
      const existingBanner = container.querySelector('.auth-error-banner');
      if (existingBanner) existingBanner.remove();
      
      const banner = document.createElement('div');
      banner.className = 'auth-error-banner';
      banner.innerHTML = `
        <div style="display: flex; align-items: center; gap: 8px; padding: 12px;">
          <span style="color: #dc3545; font-size: 18px;">⚠️</span>
          <div style="flex: 1; white-space: pre-line;">${errorMessage}</div>
        </div>
      `;
      banner.style.cssText = `
        background-color: #f8d7da;
        border: 1px solid #f5c6cb;
        border-radius: 4px;
        margin-bottom: 16px;
        color: #721c24;
      `;
      
      container.insertBefore(banner, table);
      
      // Also highlight all rows in the table
      const tableRows = table.querySelectorAll('tr');
      tableRows.forEach(row => {
        if (row.rowIndex > 0) { // Skip header row
          row.style.borderLeft = '3px solid #dc3545';
          row.style.backgroundColor = '#fff5f5';
        }
      });
    }
  }
  
  /**
   * Highlight records table errors
   */
  static highlightRecordsErrors(errorMessage, tableType = 'incomingRecords') {
    const table = document.querySelector(`[name="${tableType}"]`) || 
                  document.querySelector('[type="records-table"]') ||
                  document.querySelector('.records-table') ||
                  document.querySelector('.insa-table') ||
                  document.querySelector('table');
    
    if (table) {
      table.style.border = '2px solid #dc3545';
      
      const container = table.parentElement;
      
      // Remove existing banner
      const existingBanner = container.querySelector('.records-error-banner');
      if (existingBanner) existingBanner.remove();
      
      const banner = document.createElement('div');
      banner.className = 'records-error-banner';
      banner.innerHTML = `
        <div style="display: flex; align-items: center; gap: 8px; padding: 12px;">
          <span style="color: #dc3545; font-size: 18px;">⚠️</span>
          <div style="flex: 1; white-space: pre-line;">${errorMessage}</div>
        </div>
      `;
      banner.style.cssText = `
        background-color: #f8d7da;
        border: 1px solid #f5c6cb;
        border-radius: 4px;
        margin-bottom: 16px;
        color: #721c24;
      `;
      
      container.insertBefore(banner, table);
      
      // Also highlight all rows in the table
      const tableRows = table.querySelectorAll('tr');
      tableRows.forEach(row => {
        if (row.rowIndex > 0) { // Skip header row
          row.style.borderLeft = '3px solid #dc3545';
          row.style.backgroundColor = '#fff5f5';
        }
      });
    }
  }
  
  /**
   * Highlight schedule table errors
   */
  static highlightScheduleErrors(errors, formDefinition) {
    const scheduleTable = document.querySelector('[type="schedule-table"]') || 
                          document.querySelector('.schedule-table') ||
                          document.querySelector('.insa-schedule-table');
    
    if (scheduleTable) {
      scheduleTable.style.border = '2px solid #dc3545';
      
      const container = scheduleTable.parentElement;
      
      // Remove existing schedule banner
      const existingBanner = container.querySelector('.schedule-error-banner');
      if (existingBanner) existingBanner.remove();
      
      // Create error messages for each session
      let errorMessages = [];
      const sessionLabels = {
        'session_opening': 'Opening Session (8:30 – 9:00)',
        'session_morning_1': 'Morning Session 1 (9:00 – 10:30 AM)',
        'session_morning_2': 'Morning Session 2 (11:00 – 12:30)',
        'session_afternoon_1': 'Afternoon Session 1 (2:00 – 3:30)',
        'session_afternoon_2': 'Afternoon Session 2 (4:00 – 5:00)'
      };
      
      Object.keys(errors).forEach(fieldName => {
        if (fieldName.startsWith('session_') && sessionLabels[fieldName]) {
          errorMessages.push(`• ${sessionLabels[fieldName]}: ${errors[fieldName]}`);
        }
      });
      
      if (errorMessages.length > 0) {
        const banner = document.createElement('div');
        banner.className = 'schedule-error-banner';
        banner.innerHTML = `
          <div style="display: flex; align-items: center; gap: 8px; padding: 12px;">
            <span style="color: #dc3545; font-size: 18px;">⚠️</span>
            <div style="flex: 1;">
              <strong style="display: block; margin-bottom: 4px; color: #721c24;">Training Schedule Errors:</strong>
              <div style="color: #721c24; white-space: pre-line;">${errorMessages.join('\n')}</div>
            </div>
          </div>
        `;
        banner.style.cssText = `
          background-color: #f8d7da;
          border: 1px solid #f5c6cb;
          border-radius: 4px;
          margin-bottom: 16px;
        `;
        
        container.insertBefore(banner, scheduleTable);
      }
      
      // Also highlight individual session cells
      errorMessages.forEach((errorMsg, index) => {
        const sessionName = Object.keys(sessionLabels)[index];
        if (sessionName) {
          // Try to find the cell for this session
          const sessionCell = document.querySelector(`[data-session="${sessionName}"]`) ||
                             document.querySelector(`[name*="${sessionName}"]`);
          if (sessionCell) {
            sessionCell.style.border = '2px solid #dc3545';
            sessionCell.style.backgroundColor = '#fff5f5';
            sessionCell.classList.add('field-error');
          }
        }
      });
    }
  }
  
  /**
   * Highlight table errors
   */
  static highlightTableErrors(errorMessage, tableType = 'deliveryLog') {
    const table = document.querySelector(`[name="${tableType}"]`) || 
                  document.querySelector('.insa-table') ||
                  document.querySelector('table');
    
    if (table) {
      table.style.border = '2px solid #dc3545';
      
      const container = table.parentElement;
      
      // Remove existing banner
      const existingBanner = container.querySelector('.table-error-banner');
      if (existingBanner) existingBanner.remove();
      
      const banner = document.createElement('div');
      banner.className = 'table-error-banner';
      banner.innerHTML = `
        <div style="display: flex; align-items: center; gap: 8px; padding: 12px;">
          <span style="color: #dc3545; font-size: 18px;">⚠️</span>
          <div style="flex: 1; white-space: pre-line;">${errorMessage}</div>
        </div>
      `;
      banner.style.cssText = `
        background-color: #f8d7da;
        border: 1px solid #f5c6cb;
        border-radius: 4px;
        margin-bottom: 16px;
        color: #721c24;
      `;
      
      container.insertBefore(banner, table);
    }
  }

  /**
   * Highlight risk assessment table errors
   */
  static highlightRiskErrors(errorMessage, tableType = 'risk_assessment') {
    const riskContainer = document.querySelector(`[name="${tableType}"]`) || 
                         document.querySelector('[type="risk-assessment"]') ||
                         document.querySelector('.risk-assessment') ||
                         document.querySelector('.risk-table') ||
                         document.querySelector('.insa-table') ||
                         document.querySelector('table');
    
    if (riskContainer) {
      riskContainer.style.border = '2px solid #dc3545';
      
      const container = riskContainer.parentElement;
      
      // Remove existing banner
      const existingBanner = container.querySelector('.risk-error-banner');
      if (existingBanner) existingBanner.remove();
      
      const banner = document.createElement('div');
      banner.className = 'risk-error-banner';
      banner.innerHTML = `
        <div style="display: flex; align-items: center; gap: 8px; padding: 12px;">
          <span style="color: #dc3545; font-size: 18px;">⚠️</span>
          <div style="flex: 1; white-space: pre-line;">${errorMessage}</div>
        </div>
      `;
      banner.style.cssText = `
        background-color: #f8d7da;
        border: 1px solid #f5c6cb;
        border-radius: 4px;
        margin-bottom: 16px;
        color: #721c24;
      `;
      
      container.insertBefore(banner, riskContainer);
      
      // Also highlight all risk sections
      const riskSections = riskContainer.querySelectorAll('.risk-category, .risk-section, .category-header');
      riskSections.forEach(section => {
        section.style.borderLeft = '3px solid #dc3545';
        section.style.backgroundColor = '#fff5f5';
      });
    }
  }

  /**
   * Highlight outgoing registration table errors
   */
  static highlightOutgoingRecordsErrors(errorMessage, tableType = 'incomingRecords') {
    const table = document.querySelector(`[name="${tableType}"]`) || 
                  document.querySelector('[type="incoming-reg-table"]') ||
                  document.querySelector('.outgoing-registration-table') ||
                  document.querySelector('.insa-table') ||
                  document.querySelector('table');
    
    if (table) {
      table.style.border = '2px solid #dc3545';
      
      const container = table.parentElement;
      
      // Remove existing banner
      const existingBanner = container.querySelector('.outgoing-error-banner');
      if (existingBanner) existingBanner.remove();
      
      const banner = document.createElement('div');
      banner.className = 'outgoing-error-banner';
      banner.innerHTML = `
        <div style="display: flex; align-items: center; gap: 8px; padding: 12px;">
          <span style="color: #dc3545; font-size: 18px;">⚠️</span>
          <div style="flex: 1; white-space: pre-line;">${errorMessage}</div>
        </div>
      `;
      banner.style.cssText = `
        background-color: #f8d7da;
        border: 1px solid #f5c6cb;
        border-radius: 4px;
        margin-bottom: 16px;
        color: #721c24;
      `;
      
      container.insertBefore(banner, table);
      
      // Also highlight all rows with errors
      const tableRows = table.querySelectorAll('tr');
      tableRows.forEach((row, rowIndex) => {
        if (rowIndex > 0) { // Skip header row
          row.style.borderLeft = '3px solid #dc3545';
          row.style.backgroundColor = '#fff5f5';
        }
      });
    }
  }

  /**
   * Highlight disciplinary case form errors
   */
  static highlightDisciplinaryErrors(errorMessage, fieldName = 'disciplinary_case') {
    const disciplinaryContainer = document.querySelector(`[name="${fieldName}"]`) || 
                                 document.querySelector('[type="form11-disciplinary"]') ||
                                 document.querySelector('.disciplinary-case') ||
                                 document.querySelector('.form11-container') ||
                                 document.querySelector('.form-content');
    
    if (disciplinaryContainer) {
      disciplinaryContainer.style.border = '2px solid #dc3545';
      
      const container = disciplinaryContainer.parentElement || disciplinaryContainer;
      
      // Remove existing banner
      const existingBanner = container.querySelector('.disciplinary-error-banner');
      if (existingBanner) existingBanner.remove();
      
      const banner = document.createElement('div');
      banner.className = 'disciplinary-error-banner';
      banner.innerHTML = `
        <div style="display: flex; align-items: center; gap: 8px; padding: 12px;">
          <span style="color: #dc3545; font-size: 18px;">⚠️</span>
          <div style="flex: 1; white-space: pre-line;">${errorMessage}</div>
        </div>
      `;
      banner.style.cssText = `
        background-color: #f8d7da;
        border: 1px solid #f5c6cb;
        border-radius: 4px;
        margin-bottom: 16px;
        color: #721c24;
      `;
      
      // Insert banner at the beginning of the container
      if (container.firstChild) {
        container.insertBefore(banner, container.firstChild);
      } else {
        container.appendChild(banner);
      }
      
      // Also highlight specific sections with errors
      const sections = disciplinaryContainer.querySelectorAll('.disciplinary-section, .section-header, .case-section');
      sections.forEach(section => {
        section.style.borderLeft = '3px solid #dc3545';
        section.style.backgroundColor = '#fff5f5';
      });
    }
  }

  /**
   * Highlight document register table errors
   */
  static highlightDocumentRegisterErrors(errorMessage, tableType = 'approvedDocs') {
    const table = document.querySelector(`[name="${tableType}"]`) || 
                  document.querySelector('[type="doc-register-table"]') ||
                  document.querySelector('.document-register-table') ||
                  document.querySelector('.approved-docs-table') ||
                  document.querySelector('.insa-table') ||
                  document.querySelector('table');
    
    if (table) {
      table.style.border = '2px solid #dc3545';
      
      const container = table.parentElement;
      
      // Remove existing banner
      const existingBanner = container.querySelector('.doc-register-error-banner');
      if (existingBanner) existingBanner.remove();
      
      const banner = document.createElement('div');
      banner.className = 'doc-register-error-banner';
      banner.innerHTML = `
        <div style="display: flex; align-items: center; gap: 8px; padding: 12px;">
          <span style="color: #dc3545; font-size: 18px;">⚠️</span>
          <div style="flex: 1; white-space: pre-line;">${errorMessage}</div>
        </div>
      `;
      banner.style.cssText = `
        background-color: #f8d7da;
        border: 1px solid #f5c6cb;
        border-radius: 4px;
        margin-bottom: 16px;
        color: #721c24;
      `;
      
      container.insertBefore(banner, table);
      
      // Also highlight all rows with errors
      const tableRows = table.querySelectorAll('tr');
      tableRows.forEach((row, rowIndex) => {
        if (rowIndex > 0) { // Skip header row
          row.style.borderLeft = '3px solid #dc3545';
          row.style.backgroundColor = '#fff5f5';
        }
      });
    }
  }
  
  /**
   * Clear all errors
   */
  static clearErrors() {
    document.querySelectorAll('.field-error').forEach(el => {
      el.classList.remove('field-error');
      el.style.border = '';
      el.style.backgroundColor = '';
    });
    
    document.querySelectorAll('.error-message').forEach(el => {
      el.remove();
    });
    
    document.querySelectorAll('.form-level-error').forEach(el => {
      el.remove();
    });
    
    document.querySelectorAll('.table-error-banner').forEach(el => {
      el.remove();
    });
    
    document.querySelectorAll('.schedule-error-banner').forEach(el => {
      el.remove();
    });
    
    document.querySelectorAll('.records-error-banner').forEach(el => {
      el.remove();
    });
    
    document.querySelectorAll('.auth-error-banner').forEach(el => {
      el.remove();
    });
    
    document.querySelectorAll('.closing-error-banner').forEach(el => {
      el.remove();
    });

    document.querySelectorAll('.risk-error-banner').forEach(el => {
      el.remove();
    });

    document.querySelectorAll('.outgoing-error-banner').forEach(el => {
      el.remove();
    });

    document.querySelectorAll('.disciplinary-error-banner').forEach(el => {
      el.remove();
    });

    document.querySelectorAll('.doc-register-error-banner').forEach(el => {
      el.remove();
    });
    
    // Clear disciplinary section borders
    const disciplinarySections = document.querySelectorAll('.disciplinary-section, .section-header, .case-section');
    disciplinarySections.forEach(section => {
      section.style.borderLeft = '';
      section.style.backgroundColor = '';
    });
    
    // Clear disciplinary container border
    const disciplinaryContainers = document.querySelectorAll('[name="disciplinary_case"], [type="form11-disciplinary"], .disciplinary-case');
    disciplinaryContainers.forEach(container => {
      container.style.border = '';
    });
    
    // Clear risk section borders
    const riskSections = document.querySelectorAll('.risk-category, .risk-section, .category-header');
    riskSections.forEach(section => {
      section.style.borderLeft = '';
      section.style.backgroundColor = '';
    });
    
    // Clear table borders
    const tables = document.querySelectorAll(
      '[name="deliveryLog"], [name="incomingRecords"], [name="authorizationTable"], ' +
      '[name="approvedDocs"], .insa-table, table, .schedule-table, ' +
      '.records-table, .auth-table, .document-register-table'
    );
    tables.forEach(table => {
      table.style.border = '';
    });
    
    // Clear table row backgrounds
    const tableRows = document.querySelectorAll('tr');
    tableRows.forEach(row => {
      row.style.borderLeft = '';
      row.style.backgroundColor = '';
    });

    // Clear outgoing table row backgrounds
    const outgoingRows = document.querySelectorAll('.outgoing-registration-table tr, [type="incoming-reg-table"] tr');
    outgoingRows.forEach(row => {
      row.style.borderLeft = '';
      row.style.backgroundColor = '';
    });
  }
}