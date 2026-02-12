export const CORRECTIVE_ACTION = {
  formId: 'CORRECTIVE_ACTION',
  formName: 'Corrective Action Form',
  formType: 'corrective',
  
  // 🔴 NEW: Validation configuration
  validation: {
    // 1. Required fields
    requiredFields: [
      'functionName', 'plannerDate', 'plannerEntries'
    ],
    
    // 2. Custom validation rules
    customRules: [
      {
        // Rule 1: At least one planner entry must be completed
        validate: (formData) => {
          const entries = formData.plannerEntries;
          if (!entries || !Array.isArray(entries)) return false;
          
          return entries.some(entry => 
            entry && typeof entry === 'object' && 
            (entry.nonConformities || entry.ncrNo || entry.rootCauses || 
             entry.actions || entry.realizationDate || entry.responsibility)
          );
        },
        message: "❌ At least one corrective action entry must be completed"
      },
      {
        // Rule 2: Validate each planner entry that has data
        validate: (formData) => {
          const entries = formData.plannerEntries;
          if (!entries || !Array.isArray(entries)) return true;
          
          return entries.every((entry, index) => {
            if (!entry || typeof entry !== 'object') return true;
            
            // Check if this entry has any data
            const hasData = Object.values(entry).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return true; // Skip empty entries
            
            // Required fields for non-empty entries
            const requiredFields = [
              'nonConformities', 'rootCauses', 'actions', 
              'realizationDate', 'responsibility'
            ];
            
            return requiredFields.every(field => {
              const fieldValue = entry[field];
              return fieldValue && 
                     typeof fieldValue === 'string' && 
                     fieldValue.trim() !== '';
            });
          });
        },
        message: (formData) => {
          const entries = formData.plannerEntries;
          if (!entries || !Array.isArray(entries)) return "❌ Planner entries data is invalid";
          
          const incompleteEntries = [];
          
          entries.forEach((entry, index) => {
            if (!entry || typeof entry !== 'object') return;
            
            // Check if entry has any data
            const hasData = Object.values(entry).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return; // Skip empty entries
            
            // Check required fields
            const requiredFields = [
              { key: 'nonConformities', label: 'Actual/Potential Non-conformities' },
              { key: 'rootCauses', label: 'Root Causes' },
              { key: 'actions', label: 'Actions to be taken' },
              { key: 'realizationDate', label: 'Specific Date of Realization' },
              { key: 'responsibility', label: 'Responsibility' }
            ];
            
            const missingFields = [];
            
            requiredFields.forEach(field => {
              const fieldValue = entry[field.key];
              if (!fieldValue || typeof fieldValue !== 'string' || fieldValue.trim() === '') {
                missingFields.push(field.label);
              }
            });
            
            if (missingFields.length > 0) {
              incompleteEntries.push(`Entry ${index + 1}: Missing ${missingFields.join(', ')}`);
            }
          });
          
          if (incompleteEntries.length === 0) return "❌ Planner entry validation failed";
          
          return `❌ Incomplete planner entries:\n${incompleteEntries.map(entry => `• ${entry}`).join('\n')}`;
        }
      },
      {
        // Rule 3: Validate function name
        field: 'functionName',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          return trimmed.length >= 2 && trimmed.length <= 100;
        },
        message: (value) => {
          if (!value || value.trim().length < 2) {
            return "❌ Function name must be at least 2 characters";
          }
          if (value.trim().length > 100) {
            return `❌ Function name cannot exceed 100 characters (current: ${value.trim().length})`;
          }
          return "❌ Function name validation failed";
        }
      },
      {
        // Rule 4: Validate planner date format and logic
        field: 'plannerDate',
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
            return "❌ Planner date is required";
          }
          
          const date = new Date(value);
          if (isNaN(date.getTime())) {
            return `❌ Invalid planner date format: "${value}"`;
          }
          
          const today = new Date();
          today.setHours(23, 59, 59, 999);
          
          if (date > today) {
            return `❌ Planner date cannot be in the future: "${value}"`;
          }
          
          return "❌ Planner date validation failed";
        }
      },
      {
        // Rule 5: Validate NCR number format
        validate: (formData) => {
          const entries = formData.plannerEntries;
          if (!entries || !Array.isArray(entries)) return true;
          
          return entries.every(entry => {
            if (!entry || typeof entry !== 'object') return true;
            
            const ncrNo = entry.ncrNo;
            if (!ncrNo || typeof ncrNo !== 'string') return true;
            
            const trimmed = ncrNo.trim();
            if (trimmed === '') return true;
            
            // NCR number format: NCR/2024/001 or similar
            return /^[A-Za-z]{2,4}\/[0-9]{4}\/[0-9]{3,4}$/.test(trimmed) || 
                   /^[A-Za-z0-9./-]{3,20}$/.test(trimmed);
          });
        },
        message: (formData) => {
          const entries = formData.plannerEntries;
          if (!entries || !Array.isArray(entries)) return "❌ NCR number validation error";
          
          const invalidNCRs = [];
          
          entries.forEach((entry, index) => {
            if (!entry || typeof entry !== 'object') return;
            
            const ncrNo = entry.ncrNo;
            if (!ncrNo || typeof ncrNo !== 'string') return;
            
            const trimmed = ncrNo.trim();
            if (trimmed === '') return;
            
            if (!/^[A-Za-z]{2,4}\/[0-9]{4}\/[0-9]{3,4}$/.test(trimmed) && 
                !/^[A-Za-z0-9./-]{3,20}$/.test(trimmed)) {
              invalidNCRs.push(`Entry ${index + 1}: Invalid NCR number "${ncrNo}" (format: NCR/2024/001 or similar)`);
            }
          });
          
          if (invalidNCRs.length === 0) return "❌ Invalid NCR numbers";
          
          return `❌ Invalid NCR numbers:\n${invalidNCRs.map(ncr => `• ${ncr}`).join('\n')}`;
        }
      },
      {
        // Rule 6: Validate realization dates are not in past compared to planner date
        validate: (formData) => {
          const plannerDateStr = formData.plannerDate;
          const entries = formData.plannerEntries;
          
          if (!plannerDateStr || !entries || !Array.isArray(entries)) return true;
          
          const plannerDate = new Date(plannerDateStr);
          if (isNaN(plannerDate.getTime())) return true;
          
          return entries.every(entry => {
            if (!entry || typeof entry !== 'object') return true;
            
            const realizationDateStr = entry.realizationDate;
            if (!realizationDateStr || typeof realizationDateStr !== 'string') return true;
            
            const realizationDate = new Date(realizationDateStr);
            if (isNaN(realizationDate.getTime())) return false;
            
            // Realization date should not be before planner date
            return realizationDate >= plannerDate;
          });
        },
        message: (formData) => {
          const plannerDateStr = formData.plannerDate;
          const entries = formData.plannerEntries;
          
          if (!plannerDateStr || !entries || !Array.isArray(entries)) {
            return "❌ Date validation error";
          }
          
          const plannerDate = new Date(plannerDateStr);
          if (isNaN(plannerDate.getTime())) {
            return "❌ Invalid planner date for comparison";
          }
          
          const invalidDates = [];
          
          entries.forEach((entry, index) => {
            if (!entry || typeof entry !== 'object') return;
            
            const realizationDateStr = entry.realizationDate;
            if (!realizationDateStr || typeof realizationDateStr !== 'string') return;
            
            const realizationDate = new Date(realizationDateStr);
            if (isNaN(realizationDate.getTime())) {
              invalidDates.push(`Entry ${index + 1}: Invalid realization date "${realizationDateStr}"`);
              return;
            }
            
            if (realizationDate < plannerDate) {
              invalidDates.push(`Entry ${index + 1}: Realization date cannot be before planner date (${realizationDateStr} < ${plannerDateStr})`);
            }
          });
          
          if (invalidDates.length === 0) return "❌ Date logic validation failed";
          
          return `❌ Invalid realization dates:\n${invalidDates.map(date => `• ${date}`).join('\n')}`;
        }
      },
      {
        // Rule 7: Validate follow-up dates are after realization dates
        validate: (formData) => {
          const entries = formData.plannerEntries;
          if (!entries || !Array.isArray(entries)) return true;
          
          return entries.every(entry => {
            if (!entry || typeof entry !== 'object') return true;
            
            const realizationDateStr = entry.realizationDate;
            const followUpDatesStr = entry.followUpDates;
            
            if (!realizationDateStr || !followUpDatesStr || 
                typeof realizationDateStr !== 'string' || typeof followUpDatesStr !== 'string') {
              return true;
            }
            
            const realizationDate = new Date(realizationDateStr);
            if (isNaN(realizationDate.getTime())) return true;
            
            // Follow-up dates can be multiple dates separated by commas
            const followUpDateStrs = followUpDatesStr.split(',').map(date => date.trim());
            
            return followUpDateStrs.every(followUpStr => {
              if (followUpStr === '') return true;
              
              const followUpDate = new Date(followUpStr);
              if (isNaN(followUpDate.getTime())) return false;
              
              // Follow-up date should be after or equal to realization date
              return followUpDate >= realizationDate;
            });
          });
        },
        message: (formData) => {
          const entries = formData.plannerEntries;
          if (!entries || !Array.isArray(entries)) return "❌ Follow-up date validation error";
          
          const invalidFollowUps = [];
          
          entries.forEach((entry, index) => {
            if (!entry || typeof entry !== 'object') return;
            
            const realizationDateStr = entry.realizationDate;
            const followUpDatesStr = entry.followUpDates;
            
            if (!realizationDateStr || !followUpDatesStr) return;
            
            const realizationDate = new Date(realizationDateStr);
            if (isNaN(realizationDate.getTime())) return;
            
            const followUpDateStrs = followUpDatesStr.split(',').map(date => date.trim());
            
            followUpDateStrs.forEach((followUpStr, followUpIndex) => {
              if (followUpStr === '') return;
              
              const followUpDate = new Date(followUpStr);
              if (isNaN(followUpDate.getTime())) {
                invalidFollowUps.push(`Entry ${index + 1}, Follow-up ${followUpIndex + 1}: Invalid date "${followUpStr}"`);
                return;
              }
              
              if (followUpDate < realizationDate) {
                invalidFollowUps.push(`Entry ${index + 1}, Follow-up ${followUpIndex + 1}: Follow-up date cannot be before realization date (${followUpStr} < ${realizationDateStr})`);
              }
            });
          });
          
          if (invalidFollowUps.length === 0) return "❌ Follow-up date logic validation failed";
          
          return `❌ Invalid follow-up dates:\n${invalidFollowUps.map(followUp => `• ${followUp}`).join('\n')}`;
        }
      },
      {
        // Rule 8: Validate corrective action status is properly set
        validate: (formData) => {
          const entries = formData.plannerEntries;
          if (!entries || !Array.isArray(entries)) return true;
          
          return entries.every(entry => {
            if (!entry || typeof entry !== 'object') return true;
            
            // If entry has data, check if status is set
            const hasData = Object.values(entry).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return true;
            
            // Check if status is properly set (either closed or notClosed)
            const isClosed = entry.closed === true || entry.closed === 'true' || entry.closed === '1';
            const isNotClosed = entry.notClosed === true || entry.notClosed === 'true' || entry.notClosed === '1';
            
            // Must have exactly one status set
            return (isClosed && !isNotClosed) || (!isClosed && isNotClosed);
          });
        },
        message: (formData) => {
          const entries = formData.plannerEntries;
          if (!entries || !Array.isArray(entries)) return "❌ Corrective action status validation error";
          
          const invalidStatuses = [];
          
          entries.forEach((entry, index) => {
            if (!entry || typeof entry !== 'object') return;
            
            // Check if entry has data
            const hasData = Object.values(entry).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return;
            
            const isClosed = entry.closed === true || entry.closed === 'true' || entry.closed === '1';
            const isNotClosed = entry.notClosed === true || entry.notClosed === 'true' || entry.notClosed === '1';
            
            if (!isClosed && !isNotClosed) {
              invalidStatuses.push(`Entry ${index + 1}: Corrective action status not set (select Closed or Not Closed)`);
            } else if (isClosed && isNotClosed) {
              invalidStatuses.push(`Entry ${index + 1}: Cannot be both Closed and Not Closed`);
            }
          });
          
          if (invalidStatuses.length === 0) return "❌ Status validation failed";
          
          return `❌ Invalid corrective action status:\n${invalidStatuses.map(status => `• ${status}`).join('\n')}`;
        }
      }
    ],
    
    // 3. Field-specific validators
    fieldValidators: {
      functionName: [
        {
          validate: (value) => {
            if (!value) return true;
            // Should be a valid department/function name
            return /^[A-Za-z\s\-,&()]+$/.test(value.trim());
          },
          message: "❌ Function name can only contain letters, spaces, commas, dashes, ampersands, and parentheses"
        }
      ],
      plannerEntries: [
        {
          // Validate maximum entries
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            return value.length <= 20;
          },
          message: (value, formData) => {
            if (value && value.length > 20) {
              return `❌ Maximum 20 corrective action entries allowed (current: ${value.length})`;
            }
            return "❌ Too many planner entries";
          }
        },
        {
          // Validate non-conformities description length
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(entry => {
              if (!entry || !entry.nonConformities || typeof entry.nonConformities !== 'string') return true;
              return entry.nonConformities.trim().length <= 500;
            });
          },
          message: (value, formData) => {
            if (!value || !Array.isArray(value)) return "❌ Non-conformities length validation error";
            
            const longDescriptions = [];
            
            value.forEach((entry, index) => {
              if (entry && entry.nonConformities && entry.nonConformities.trim().length > 500) {
                longDescriptions.push(`Entry ${index + 1}: ${entry.nonConformities.trim().length} characters (max: 500)`);
              }
            });
            
            if (longDescriptions.length === 0) return "❌ Non-conformities length validation failed";
            
            return `❌ Non-conformities descriptions too long:\n${longDescriptions.map(desc => `• ${desc}`).join('\n')}`;
          }
        },
        {
          // Validate root causes length
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(entry => {
              if (!entry || !entry.rootCauses || typeof entry.rootCauses !== 'string') return true;
              return entry.rootCauses.trim().length <= 300;
            });
          },
          message: (value, formData) => {
            if (!value || !Array.isArray(value)) return "❌ Root causes length validation error";
            
            const longCauses = [];
            
            value.forEach((entry, index) => {
              if (entry && entry.rootCauses && entry.rootCauses.trim().length > 300) {
                longCauses.push(`Entry ${index + 1}: ${entry.rootCauses.trim().length} characters (max: 300)`);
              }
            });
            
            if (longCauses.length === 0) return "❌ Root causes length validation failed";
            
            return `❌ Root causes descriptions too long:\n${longCauses.map(cause => `• ${cause}`).join('\n')}`;
          }
        },
        {
          // Validate actions length
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(entry => {
              if (!entry || !entry.actions || typeof entry.actions !== 'string') return true;
              return entry.actions.trim().length <= 400;
            });
          },
          message: (value, formData) => {
            if (!value || !Array.isArray(value)) return "❌ Actions length validation error";
            
            const longActions = [];
            
            value.forEach((entry, index) => {
              if (entry && entry.actions && entry.actions.trim().length > 400) {
                longActions.push(`Entry ${index + 1}: ${entry.actions.trim().length} characters (max: 400)`);
              }
            });
            
            if (longActions.length === 0) return "❌ Actions length validation failed";
            
            return `❌ Actions descriptions too long:\n${longActions.map(action => `• ${action}`).join('\n')}`;
          }
        },
        {
          // Validate responsibility field
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(entry => {
              if (!entry || !entry.responsibility || typeof entry.responsibility !== 'string') return true;
              
              const responsibility = entry.responsibility.trim();
              return responsibility.length >= 2 && responsibility.length <= 100;
            });
          },
          message: (value, formData) => {
            if (!value || !Array.isArray(value)) return "❌ Responsibility validation error";
            
            const invalidResponsibilities = [];
            
            value.forEach((entry, index) => {
              if (!entry || !entry.responsibility || typeof entry.responsibility !== 'string') return;
              
              const responsibility = entry.responsibility.trim();
              if (responsibility === '') return;
              
              if (responsibility.length < 2) {
                invalidResponsibilities.push(`Entry ${index + 1}: Responsibility must be at least 2 characters`);
              } else if (responsibility.length > 100) {
                invalidResponsibilities.push(`Entry ${index + 1}: Responsibility cannot exceed 100 characters (current: ${responsibility.length})`);
              }
            });
            
            if (invalidResponsibilities.length === 0) return "❌ Responsibility validation failed";
            
            return `❌ Invalid responsibilities:\n${invalidResponsibilities.map(resp => `• ${resp}`).join('\n')}`;
          }
        },
        {
          // Validate that closed entries have realization date in past
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            
            const today = new Date();
            today.setHours(23, 59, 59, 999);
            
            return value.every(entry => {
              if (!entry || typeof entry !== 'object') return true;
              
              const isClosed = entry.closed === true || entry.closed === 'true' || entry.closed === '1';
              if (!isClosed) return true;
              
              const realizationDateStr = entry.realizationDate;
              if (!realizationDateStr || typeof realizationDateStr !== 'string') return true;
              
              const realizationDate = new Date(realizationDateStr);
              if (isNaN(realizationDate.getTime())) return true;
              
              // If entry is closed, realization date should be in past
              return realizationDate <= today;
            });
          },
          message: (value, formData) => {
            if (!value || !Array.isArray(value)) return "❌ Closed entry validation error";
            
            const today = new Date();
            today.setHours(23, 59, 59, 999);
            
            const futureClosedEntries = [];
            
            value.forEach((entry, index) => {
              if (!entry || typeof entry !== 'object') return;
              
              const isClosed = entry.closed === true || entry.closed === 'true' || entry.closed === '1';
              if (!isClosed) return;
              
              const realizationDateStr = entry.realizationDate;
              if (!realizationDateStr || typeof realizationDateStr !== 'string') return;
              
              const realizationDate = new Date(realizationDateStr);
              if (isNaN(realizationDate.getTime())) return;
              
              if (realizationDate > today) {
                futureClosedEntries.push(`Entry ${index + 1}: Cannot be closed with future realization date (${realizationDateStr})`);
              }
            });
            
            if (futureClosedEntries.length === 0) return "❌ Closed entry validation failed";
            
            return `❌ Invalid closed entries:\n${futureClosedEntries.map(entry => `• ${entry}`).join('\n')}`;
          }
        }
      ]
    }
  },
  
  // Existing sections array
  sections: [
    {
      rows: [
        {
          type: "grid-row",
          cells: [
            { label: "Name of the Function: (Planner)", name: "functionName", type: "text" },
            { label: "Date:", name: "plannerDate", type: "date" }
          ]
        },
        {
          type: "planner-table",
          name: "plannerEntries",
          headers: [
            "Actual/Potential Non-conformities",
            "NCR No. (if applicable)",
            "Root Causes",
            "Actions to be taken",
            "Specific Date of Realization",
            "Follow-up Date(s)",
            "Responsibility",
            "Corrective Action Status" // Parent header for Closed/Not Closed
          ],
          subHeaders: ["Closed", "Not Closed"]
        }
      ]
    }
  ]
};