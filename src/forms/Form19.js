export const NON_CONFORMANCE_REPORT = {
  formId: 'NON_CONFORMANCE_REPORT',
  formName: 'Non-Conformance Report',
  formType: 'ncr',
  
  // 🔴 NEW: Validation configuration
  validation: {
    // 1. Required fields
    requiredFields: [
      'dateConducted', 'auditRefNo', 'ncrNo', 'auditorsList', 'dateIssuedToAuditee',
      'auditee', 'location', 'ncrDescription', 'objectiveEvidence', 'isoRequirement',
      'auditeeAgreeName', 'auditeeAgreeSig', 'auditeeAgreeDate', 'correctiveActions'
    ],
    
    // 2. Custom validation rules
    customRules: [
      {
        // Rule 1: Validate audit conducted date
        field: 'dateConducted',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          const date = new Date(trimmed);
          
          if (isNaN(date.getTime())) return false;
          
          // Date should not be in future
          const today = new Date();
          today.setHours(23, 59, 59, 999);
          
          return date <= today;
        },
        message: (value) => {
          if (!value) {
            return "❌ Date audit conducted is required";
          }
          
          const date = new Date(value);
          if (isNaN(date.getTime())) {
            return `❌ Invalid date format: "${value}"`;
          }
          
          const today = new Date();
          today.setHours(23, 59, 59, 999);
          
          if (date > today) {
            return `❌ Date audit conducted cannot be in the future: "${value}"`;
          }
          
          return "❌ Date validation failed";
        }
      },
      {
        // Rule 2: Validate audit reference number format
        field: 'auditRefNo',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          // Audit reference format: AUD/2024/001 or similar
          return /^[A-Za-z]{2,4}\/[0-9]{4}\/[0-9]{3,4}$/.test(trimmed) || 
                 /^[A-Za-z0-9./-]{3,20}$/.test(trimmed);
        },
        message: (value) => {
          if (!value) {
            return "❌ Audit reference number is required";
          }
          return `❌ Invalid audit reference format: "${value}" (valid: AUD/2024/001 or alphanumeric with ./-)`;
        }
      },
      {
        // Rule 3: Validate NCR number format
        field: 'ncrNo',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          // NCR number format: NCR/2024/001 or similar
          return /^[A-Za-z]{2,4}\/[0-9]{4}\/[0-9]{3,4}$/.test(trimmed) || 
                 /^[A-Za-z0-9./-]{3,20}$/.test(trimmed);
        },
        message: (value) => {
          if (!value) {
            return "❌ NCR number is required";
          }
          return `❌ Invalid NCR number format: "${value}" (valid: NCR/2024/001 or alphanumeric with ./-)`;
        }
      },
      {
        // Rule 4: At least one auditor must be listed
        validate: (formData) => {
          const auditors = formData.auditorsList;
          if (!auditors || !Array.isArray(auditors)) return false;
          
          return auditors.some(auditor => 
            auditor && typeof auditor === 'object' && 
            (auditor.name || auditor.signature)
          );
        },
        message: "❌ At least one auditor must be listed"
      },
      {
        // Rule 5: Validate each auditor entry
        validate: (formData) => {
          const auditors = formData.auditorsList;
          if (!auditors || !Array.isArray(auditors)) return true;
          
          return auditors.every((auditor, index) => {
            if (!auditor || typeof auditor !== 'object') return true;
            
            // Check if this entry has any data
            const hasData = Object.values(auditor).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return true; // Skip empty entries
            
            // Required fields for non-empty auditor entries
            const requiredFields = ['name', 'signature'];
            
            return requiredFields.every(field => {
              const fieldValue = auditor[field];
              return fieldValue && 
                     typeof fieldValue === 'string' && 
                     fieldValue.trim() !== '';
            });
          });
        },
        message: (formData) => {
          const auditors = formData.auditorsList;
          if (!auditors || !Array.isArray(auditors)) return "❌ Auditors data is invalid";
          
          const incompleteAuditors = [];
          
          auditors.forEach((auditor, index) => {
            if (!auditor || typeof auditor !== 'object') return;
            
            // Check if entry has any data
            const hasData = Object.values(auditor).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return; // Skip empty entries
            
            // Check required fields
            const requiredFields = [
              { key: 'name', label: 'Auditor Name' },
              { key: 'signature', label: 'Auditor Signature' }
            ];
            
            const missingFields = [];
            
            requiredFields.forEach(field => {
              const fieldValue = auditor[field.key];
              if (!fieldValue || typeof fieldValue !== 'string' || fieldValue.trim() === '') {
                missingFields.push(field.label);
              }
            });
            
            if (missingFields.length > 0) {
              incompleteAuditors.push(`Auditor ${index + 1}: Missing ${missingFields.join(', ')}`);
            }
          });
          
          if (incompleteAuditors.length === 0) return "❌ Auditor validation failed";
          
          return `❌ Incomplete auditor entries:\n${incompleteAuditors.map(auditor => `• ${auditor}`).join('\n')}`;
        }
      },
      {
        // Rule 6: Validate date NCR issued to auditee
        field: 'dateIssuedToAuditee',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          const date = new Date(trimmed);
          
          if (isNaN(date.getTime())) return false;
          
          // Date should not be in future
          const today = new Date();
          today.setHours(23, 59, 59, 999);
          
          return date <= today;
        },
        message: (value) => {
          if (!value) {
            return "❌ Date NCR issued to auditee is required";
          }
          
          const date = new Date(value);
          if (isNaN(date.getTime())) {
            return `❌ Invalid date format: "${value}"`;
          }
          
          const today = new Date();
          today.setHours(23, 59, 59, 999);
          
          if (date > today) {
            return `❌ Date issued cannot be in the future: "${value}"`;
          }
          
          return "❌ Date validation failed";
        }
      },
      {
        // Rule 7: Validate date issued is after audit date
        validate: (formData) => {
          const auditDateStr = formData.dateConducted;
          const issuedDateStr = formData.dateIssuedToAuditee;
          
          if (!auditDateStr || !issuedDateStr) return true;
          
          const auditDate = new Date(auditDateStr);
          const issuedDate = new Date(issuedDateStr);
          
          if (isNaN(auditDate.getTime()) || isNaN(issuedDate.getTime())) return true;
          
          // NCR should be issued on or after audit date
          return issuedDate >= auditDate;
        },
        message: (formData) => {
          const auditDateStr = formData.dateConducted;
          const issuedDateStr = formData.dateIssuedToAuditee;
          
          if (!auditDateStr || !issuedDateStr) {
            return "❌ Date comparison error";
          }
          
          const auditDate = new Date(auditDateStr);
          const issuedDate = new Date(issuedDateStr);
          
          if (isNaN(auditDate.getTime()) || isNaN(issuedDate.getTime())) {
            return "❌ Invalid dates for comparison";
          }
          
          if (issuedDate < auditDate) {
            return `❌ Date issued (${issuedDateStr}) cannot be before audit date (${auditDateStr})`;
          }
          
          return "❌ Date comparison validation failed";
        }
      },
      {
        // Rule 8: Validate auditee field
        field: 'auditee',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          return trimmed.length >= 2 && trimmed.length <= 200;
        },
        message: (value) => {
          if (!value || value.trim().length < 2) {
            return "❌ Auditee must be at least 2 characters";
          }
          if (value.trim().length > 200) {
            return `❌ Auditee cannot exceed 200 characters (current: ${value.trim().length})`;
          }
          return "❌ Auditee validation failed";
        }
      },
      {
        // Rule 9: Validate location field
        field: 'location',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          return trimmed.length >= 2 && trimmed.length <= 150;
        },
        message: (value) => {
          if (!value || value.trim().length < 2) {
            return "❌ Location must be at least 2 characters";
          }
          if (value.trim().length > 150) {
            return `❌ Location cannot exceed 150 characters (current: ${value.trim().length})`;
          }
          return "❌ Location validation failed";
        }
      },
      {
        // Rule 10: Validate non-conformity description
        field: 'ncrDescription',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          // Must have meaningful content
          const words = trimmed.split(/\s+/).filter(word => word.length > 0);
          return words.length >= 5 && trimmed.length <= 1000;
        },
        message: (value) => {
          if (!value) {
            return "❌ Non-conformity description is required";
          }
          
          const trimmed = value.trim();
          if (trimmed.length < 20) {
            return "❌ Non-conformity description must be at least 20 characters";
          }
          
          const words = trimmed.split(/\s+/).filter(word => word.length > 0);
          if (words.length < 5) {
            return "❌ Non-conformity description must contain at least 5 words";
          }
          
          if (trimmed.length > 1000) {
            return `❌ Non-conformity description cannot exceed 1000 characters (current: ${trimmed.length})`;
          }
          
          return "❌ Non-conformity description validation failed";
        }
      },
      {
        // Rule 11: Validate objective evidence
        field: 'objectiveEvidence',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          // Must have meaningful content
          const words = trimmed.split(/\s+/).filter(word => word.length > 0);
          return words.length >= 3 && trimmed.length <= 800;
        },
        message: (value) => {
          if (!value) {
            return "❌ Objective evidence is required";
          }
          
          const trimmed = value.trim();
          if (trimmed.length < 10) {
            return "❌ Objective evidence must be at least 10 characters";
          }
          
          const words = trimmed.split(/\s+/).filter(word => word.length > 0);
          if (words.length < 3) {
            return "❌ Objective evidence must contain at least 3 words";
          }
          
          if (trimmed.length > 800) {
            return `❌ Objective evidence cannot exceed 800 characters (current: ${trimmed.length})`;
          }
          
          return "❌ Objective evidence validation failed";
        }
      },
      {
        // Rule 12: Validate ISO requirement reference
        field: 'isoRequirement',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          // Should reference ISO requirements
          const words = trimmed.split(/\s+/).filter(word => word.length > 0);
          return words.length >= 2 && trimmed.length <= 500;
        },
        message: (value) => {
          if (!value) {
            return "❌ ISO requirement reference is required";
          }
          
          const trimmed = value.trim();
          if (trimmed.length < 5) {
            return "❌ ISO requirement reference must be at least 5 characters";
          }
          
          const words = trimmed.split(/\s+/).filter(word => word.length > 0);
          if (words.length < 2) {
            return "❌ ISO requirement reference must contain at least 2 words";
          }
          
          if (trimmed.length > 500) {
            return `❌ ISO requirement reference cannot exceed 500 characters (current: ${trimmed.length})`;
          }
          
          return "❌ ISO requirement reference validation failed";
        }
      },
      {
        // Rule 13: Validate auditee agreement name
        field: 'auditeeAgreeName',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          // Should be a full name
          const nameParts = trimmed.split(/\s+/).filter(part => part.length > 0);
          return nameParts.length >= 2 && trimmed.length <= 100;
        },
        message: (value) => {
          if (!value) {
            return "❌ Auditee agreement name is required";
          }
          
          const trimmed = value.trim();
          const nameParts = trimmed.split(/\s+/).filter(part => part.length > 0);
          
          if (nameParts.length < 2) {
            return "❌ Please provide full name of auditee representative";
          }
          
          if (trimmed.length > 100) {
            return `❌ Auditee name cannot exceed 100 characters (current: ${trimmed.length})`;
          }
          
          return "❌ Auditee name validation failed";
        }
      },
      {
        // Rule 14: Validate auditee agreement signature
        field: 'auditeeAgreeSig',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          // Can be signature or initials
          return trimmed.length >= 2 && trimmed.length <= 50;
        },
        message: (value) => {
          if (!value) {
            return "❌ Auditee agreement signature is required";
          }
          
          const trimmed = value.trim();
          if (trimmed.length < 2) {
            return "❌ Signature must be at least 2 characters";
          }
          if (trimmed.length > 50) {
            return `❌ Signature cannot exceed 50 characters (current: ${trimmed.length})`;
          }
          return "❌ Signature validation failed";
        }
      },
      {
        // Rule 15: Validate auditee agreement date
        field: 'auditeeAgreeDate',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          const date = new Date(trimmed);
          
          if (isNaN(date.getTime())) return false;
          
          // Date should not be in future
          const today = new Date();
          today.setHours(23, 59, 59, 999);
          
          return date <= today;
        },
        message: (value) => {
          if (!value) {
            return "❌ Auditee agreement date is required";
          }
          
          const date = new Date(value);
          if (isNaN(date.getTime())) {
            return `❌ Invalid date format: "${value}"`;
          }
          
          const today = new Date();
          today.setHours(23, 59, 59, 999);
          
          if (date > today) {
            return `❌ Agreement date cannot be in the future: "${value}"`;
          }
          
          return "❌ Date validation failed";
        }
      },
      {
        // Rule 16: Validate agreement date is after NCR issue date
        validate: (formData) => {
          const issuedDateStr = formData.dateIssuedToAuditee;
          const agreeDateStr = formData.auditeeAgreeDate;
          
          if (!issuedDateStr || !agreeDateStr) return true;
          
          const issuedDate = new Date(issuedDateStr);
          const agreeDate = new Date(agreeDateStr);
          
          if (isNaN(issuedDate.getTime()) || isNaN(agreeDate.getTime())) return true;
          
          // Agreement should be on or after NCR issue date
          return agreeDate >= issuedDate;
        },
        message: (formData) => {
          const issuedDateStr = formData.dateIssuedToAuditee;
          const agreeDateStr = formData.auditeeAgreeDate;
          
          if (!issuedDateStr || !agreeDateStr) {
            return "❌ Date comparison error";
          }
          
          const issuedDate = new Date(issuedDateStr);
          const agreeDate = new Date(agreeDateStr);
          
          if (isNaN(issuedDate.getTime()) || isNaN(agreeDate.getTime())) {
            return "❌ Invalid dates for comparison";
          }
          
          if (agreeDate < issuedDate) {
            return `❌ Agreement date (${agreeDateStr}) cannot be before NCR issue date (${issuedDateStr})`;
          }
          
          return "❌ Date comparison validation failed";
        }
      },
      {
        // Rule 17: At least one corrective action must be specified
        validate: (formData) => {
          const actions = formData.correctiveActions;
          if (!actions || !Array.isArray(actions)) return false;
          
          return actions.some(action => 
            action && typeof action === 'object' && 
            (action.action || action.date)
          );
        },
        message: "❌ At least one corrective action must be specified"
      },
      {
        // Rule 18: Validate each corrective action entry
        validate: (formData) => {
          const actions = formData.correctiveActions;
          if (!actions || !Array.isArray(actions)) return true;
          
          return actions.every((action, index) => {
            if (!action || typeof action !== 'object') return true;
            
            // Check if this entry has any data
            const hasData = Object.values(action).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return true; // Skip empty entries
            
            // Required fields for non-empty action entries
            const requiredFields = ['action', 'date'];
            
            return requiredFields.every(field => {
              const fieldValue = action[field];
              return fieldValue && 
                     typeof fieldValue === 'string' && 
                     fieldValue.trim() !== '';
            });
          });
        },
        message: (formData) => {
          const actions = formData.correctiveActions;
          if (!actions || !Array.isArray(actions)) return "❌ Corrective actions data is invalid";
          
          const incompleteActions = [];
          
          actions.forEach((action, index) => {
            if (!action || typeof action !== 'object') return;
            
            // Check if entry has any data
            const hasData = Object.values(action).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return; // Skip empty entries
            
            // Check required fields
            const requiredFields = [
              { key: 'action', label: 'Corrective Action' },
              { key: 'date', label: 'Date of Realization' }
            ];
            
            const missingFields = [];
            
            requiredFields.forEach(field => {
              const fieldValue = action[field.key];
              if (!fieldValue || typeof fieldValue !== 'string' || fieldValue.trim() === '') {
                missingFields.push(field.label);
              }
            });
            
            if (missingFields.length > 0) {
              incompleteActions.push(`Corrective Action ${index + 1}: Missing ${missingFields.join(', ')}`);
            }
          });
          
          if (incompleteActions.length === 0) return "❌ Corrective action validation failed";
          
          return `❌ Incomplete corrective actions:\n${incompleteActions.map(action => `• ${action}`).join('\n')}`;
        }
      },
      {
        // Rule 19: Validate corrective action dates are after agreement date
        validate: (formData) => {
          const agreeDateStr = formData.auditeeAgreeDate;
          const actions = formData.correctiveActions;
          
          if (!agreeDateStr || !actions || !Array.isArray(actions)) return true;
          
          const agreeDate = new Date(agreeDateStr);
          if (isNaN(agreeDate.getTime())) return true;
          
          return actions.every(action => {
            if (!action || typeof action !== 'object') return true;
            
            const actionDateStr = action.date;
            if (!actionDateStr || typeof actionDateStr !== 'string') return true;
            
            const actionDate = new Date(actionDateStr);
            if (isNaN(actionDate.getTime())) return true;
            
            // Corrective action should be planned for after agreement
            return actionDate >= agreeDate;
          });
        },
        message: (formData) => {
          const agreeDateStr = formData.auditeeAgreeDate;
          const actions = formData.correctiveActions;
          
          if (!agreeDateStr || !actions || !Array.isArray(actions)) {
            return "❌ Date comparison error";
          }
          
          const agreeDate = new Date(agreeDateStr);
          if (isNaN(agreeDate.getTime())) {
            return "❌ Invalid agreement date for comparison";
          }
          
          const invalidDates = [];
          
          actions.forEach((action, index) => {
            if (!action || typeof action !== 'object') return;
            
            const actionDateStr = action.date;
            if (!actionDateStr || typeof actionDateStr !== 'string') return;
            
            const actionDate = new Date(actionDateStr);
            if (isNaN(actionDate.getTime())) return;
            
            if (actionDate < agreeDate) {
              invalidDates.push(`Corrective Action ${index + 1}: Date (${actionDateStr}) cannot be before agreement date (${agreeDateStr})`);
            }
          });
          
          if (invalidDates.length === 0) return "❌ Corrective action date validation failed";
          
          return `❌ Invalid corrective action dates:\n${invalidDates.map(date => `• ${date}`).join('\n')}`;
        }
      }
    ],
    
    // 3. Field-specific validators
    fieldValidators: {
      auditee: [
        {
          validate: (value) => {
            if (!value) return true;
            // Should be a department or organization name
            return /^[A-Za-z0-9\s,.&()\-/]+$/.test(value.trim());
          },
          message: "❌ Auditee can only contain letters, numbers, spaces, and basic punctuation"
        }
      ],
      location: [
        {
          validate: (value) => {
            if (!value) return true;
            // Should be a valid location
            return /^[A-Za-z0-9\s,.\-&()/]+$/.test(value.trim());
          },
          message: "❌ Location can only contain letters, numbers, spaces, and basic punctuation"
        }
      ],
      ncrDescription: [
        {
          validate: (value) => {
            if (!value) return true;
            // Should describe non-conformity
            const ncTerms = ['non-conformity', 'nonconformity', 'nc', 'finding', 'issue', 'gap', 'deficiency', 'not compliant', 'does not meet', 'violation', 'deviation'];
            const lowerValue = value.toLowerCase();
            return ncTerms.some(term => lowerValue.includes(term));
          },
          message: "❌ Non-conformity description should clearly describe the compliance issue"
        }
      ],
      objectiveEvidence: [
        {
          validate: (value) => {
            if (!value) return true;
            // Should reference evidence
            const evidenceTerms = ['evidence', 'document', 'record', 'observation', 'finding', 'shows', 'demonstrates', 'indicates', 'proves', 'confirms'];
            const lowerValue = value.toLowerCase();
            return evidenceTerms.some(term => lowerValue.includes(term));
          },
          message: "❌ Objective evidence should reference specific proof of non-conformity"
        }
      ],
      isoRequirement: [
        {
          validate: (value) => {
            if (!value) return true;
            // Should reference ISO requirements
            const isoTerms = ['iso', 'clause', 'section', 'requirement', 'standard', 'manual', 'procedure', 'instruction', 'policy'];
            const lowerValue = value.toLowerCase();
            return isoTerms.some(term => lowerValue.includes(term));
          },
          message: "❌ Should reference specific ISO requirements or organizational documents"
        }
      ],
      auditorsList: [
        {
          // Validate maximum auditors
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            return value.length <= 5;
          },
          message: (value, formData) => {
            if (value && value.length > 5) {
              return `❌ Maximum 5 auditors allowed (current: ${value.length})`;
            }
            return "❌ Too many auditors";
          }
        },
        {
          // Validate auditor name format
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(auditor => {
              if (!auditor || !auditor.name || typeof auditor.name !== 'string') return true;
              
              const name = auditor.name.trim();
              if (name === '') return true;
              
              return /^[A-Za-z\s.-]+$/.test(name);
            });
          },
          message: (value, formData) => {
            if (!value || !Array.isArray(value)) return "❌ Auditor name format error";
            
            const invalidNames = [];
            
            value.forEach((auditor, index) => {
              if (auditor && auditor.name && !/^[A-Za-z\s.-]+$/.test(auditor.name.trim())) {
                invalidNames.push(`Auditor ${index + 1}: Invalid name format "${auditor.name}"`);
              }
            });
            
            if (invalidNames.length === 0) return "❌ Auditor name validation failed";
            
            return `❌ Invalid auditor names:\n${invalidNames.map(name => `• ${name}`).join('\n')}`;
          }
        }
      ],
      correctiveActions: [
        {
          // Validate maximum actions
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            return value.length <= 10;
          },
          message: (value, formData) => {
            if (value && value.length > 10) {
              return `❌ Maximum 10 corrective actions allowed (current: ${value.length})`;
            }
            return "❌ Too many corrective actions";
          }
        },
        {
          // Validate action description length
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(action => {
              if (!action || !action.action || typeof action.action !== 'string') return true;
              return action.action.trim().length <= 300;
            });
          },
          message: (value, formData) => {
            if (!value || !Array.isArray(value)) return "❌ Action description error";
            
            const longActions = [];
            
            value.forEach((action, index) => {
              if (action && action.action && action.action.trim().length > 300) {
                longActions.push(`Action ${index + 1}: ${action.action.trim().length} characters (max: 300)`);
              }
            });
            
            if (longActions.length === 0) return "❌ Action description validation failed";
            
            return `❌ Action descriptions too long:\n${longActions.map(action => `• ${action}`).join('\n')}`;
          }
        },
        {
          // Validate action dates are not too far in future (max 1 year)
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            
            const today = new Date();
            const maxDate = new Date();
            maxDate.setFullYear(today.getFullYear() + 1);
            
            return value.every(action => {
              if (!action || !action.date || typeof action.date !== 'string') return true;
              
              const actionDate = new Date(action.date);
              if (isNaN(actionDate.getTime())) return true;
              
              return actionDate <= maxDate;
            });
          },
          message: (value, formData) => {
            if (!value || !Array.isArray(value)) return "❌ Action date range error";
            
            const today = new Date();
            const maxDate = new Date();
            maxDate.setFullYear(today.getFullYear() + 1);
            
            const futureDates = [];
            
            value.forEach((action, index) => {
              if (!action || !action.date || typeof action.date !== 'string') return;
              
              const actionDate = new Date(action.date);
              if (isNaN(actionDate.getTime())) return;
              
              if (actionDate > maxDate) {
                futureDates.push(`Action ${index + 1}: Date (${action.date}) is more than 1 year in the future`);
              }
            });
            
            if (futureDates.length === 0) return "❌ Action date validation failed";
            
            return `❌ Corrective action dates too far in future:\n${futureDates.map(date => `• ${date}`).join('\n')}`;
          }
        }
      ],
      auditeeAgreeName: [
        {
          validate: (value) => {
            if (!value) return true;
            // Should be a valid name format
            return /^[A-Za-z\s.-]+$/.test(value.trim());
          },
          message: "❌ Auditee name can only contain letters, spaces, dots, and dashes"
        }
      ],
      auditeeAgreeSig: [
        {
          validate: (value) => {
            if (!value) return true;
            // Can be initials or signature
            return /^[A-Za-z\s.]+$/.test(value.trim());
          },
          message: "❌ Signature can only contain letters, spaces, and dots"
        }
      ]
    }
  },
  
  // Existing sections array
  sections: [
    {
      sectionId: "ncr_header_top",
      rows: [
        {
          // Handles the split top box (1. Date on left, 2 & 3 on right)
          type: "ncr-header-split",
          left: { label: "1. Date audit conducted:", name: "dateConducted", type: "date" },
          rightTop: { label: "2. Audit Ref. No.:", name: "auditRefNo", type: "text" },
          rightBottom: { label: "3. NCR No.:", name: "ncrNo", type: "text" }
        }
      ]
    },
    {
      sectionId: "ncr_auditors_section",
      rows: [
        {
          // Section 4: Auditor Table
          type: "ncr-auditor-table",
          label: "4. Auditor(s)",
          name: "auditorsList",
          headers: ["Name", "Signature"],
          // The date on the right is a single field spanning the height of the auditor table
          sideField: { label: "Date the NCR issued to the Auditee:", name: "dateIssuedToAuditee", type: "date" }
        }
      ]
    },
    {
      sectionId: "ncr_details",
      rows: [
        { type: "audit-details-row", name: "auditee", label: "5. Auditee:" },
        { type: "audit-details-row", name: "location", label: "6. Location:" },
        { type: "audit-details-row", name: "ncrDescription", label: "7. Description of the non-conformity:", isTextarea: true },
        { type: "audit-details-row", name: "objectiveEvidence", label: "8. Objective evidence for the non-conformity:", isTextarea: true },
        { type: "audit-details-row", name: "isoRequirement", label: "9. The relevant ISO 9001 standard requirement/Quality Manual/Procedure/Work Instruction:", isTextarea: true }
      ]
    },
    {
      sectionId: "ncr_agreement",
      rows: [
        { type: "instruction", label: "10. The Auditee has understood and agreed on this NCR." },
        {
          type: "footer-row",
          cells: [
            { label: "Name:", name: "auditeeAgreeName", type: "text" },
            { label: "Signature:", name: "auditeeAgreeSig", type: "text" },
            { label: "Date:", name: "auditeeAgreeDate", type: "date" }
          ]
        }
      ]
    },
    {
      sectionId: "ncr_corrective_actions",
      rows: [
        {
          // Section 11: Action Plan Table
          type: "ncr-actions-table",
          label: "11. Corrective action(s) recommended by the Auditee and date of realization",
          name: "correctiveActions",
          headers: ["Corrective action(s)", "Date of realization"]
        }
      ]
    }
  ]
};