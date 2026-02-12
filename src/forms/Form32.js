export const MANAGEMENT_DECISION_FOLLOWUP = {
  formId: "FORM_32",
  formName: "Management Decision Follow-up",
  formType: "management-decision-followup",
  
  // 🔴 NEW: Validation configuration
  validation: {
    // 1. Required fields
    requiredFields: [
      'meetingIteration',
      'decisionTable'
    ],
    
    // 2. Custom validation rules
    customRules: [
      {
        // Rule 1: At least one decision entry must exist
        validate: (formData) => {
          const decisionTable = formData.decisionTable;
          if (!decisionTable || !Array.isArray(decisionTable)) return false;
          
          return decisionTable.some(entry => 
            entry && typeof entry === 'object' && 
            (entry.minuteNo || entry.decisions || entry.responsibility)
          );
        },
        message: "❌ ቢያንስ አንድ የውሳኔ መግባት መግባት አለበት / At least one decision entry is required"
      },
      {
        // Rule 2: Validate each decision entry that has data
        validate: (formData) => {
          const decisionTable = formData.decisionTable;
          if (!decisionTable || !Array.isArray(decisionTable)) return true;
          
          return decisionTable.every((entry, index) => {
            if (!entry || typeof entry !== 'object') return true;
            
            // Check if this entry has any data
            const hasData = Object.values(entry).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return true; // Skip empty entries
            
            // Required fields for non-empty entries
            const requiredFields = ['minuteNo', 'decisions', 'responsibility', 'status'];
            
            return requiredFields.every(field => {
              const fieldValue = entry[field];
              return fieldValue && 
                     typeof fieldValue === 'string' && 
                     fieldValue.trim() !== '';
            });
          });
        },
        message: (formData) => {
          const decisionTable = formData.decisionTable;
          if (!decisionTable || !Array.isArray(decisionTable)) return "❌ Decision table data is invalid";
          
          const incompleteEntries = [];
          
          decisionTable.forEach((entry, index) => {
            if (!entry || typeof entry !== 'object') return;
            
            // Check if entry has any data
            const hasData = Object.values(entry).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return; // Skip empty entries
            
            // Check required fields
            const requiredFields = [
              { key: 'minuteNo', label: 'የስብሰባው ቃለ ጉባኤ ቁጥር / Minute Number' },
              { key: 'decisions', label: 'የተላለፉ ውሳኔዎች / Decisions' },
              { key: 'responsibility', label: 'ሃላፊነት / Responsibility' },
              { key: 'status', label: 'አፈጻጸም / Status' }
            ];
            
            const missingFields = [];
            
            requiredFields.forEach(field => {
              const fieldValue = entry[field.key];
              if (!fieldValue || typeof fieldValue !== 'string' || fieldValue.trim() === '') {
                missingFields.push(field.label);
              }
            });
            
            if (missingFields.length > 0) {
              incompleteEntries.push(`ውሳኔ ${index + 1} / Decision ${index + 1}: የጎዱ መስኮች / Missing fields: ${missingFields.join(', ')}`);
            }
          });
          
          if (incompleteEntries.length === 0) return "❌ Decision entry validation failed";
          
          return `❌ ያልተሟሉ የውሳኔ መዝገቦች / Incomplete decision entries:\n${incompleteEntries.map(entry => `• ${entry}`).join('\n')}`;
        }
      },
      {
        // Rule 3: Validate meeting iteration format
        validate: (formData) => {
          const meetingIteration = formData.meetingIteration;
          if (!meetingIteration) return false;
          
          const trimmed = meetingIteration.trim();
          // Accept formats like: 1ኛ, 2ኛ, 3ኛ or 1st, 2nd, 3rd
          return /^\d+(?:ኛ|ኛው|st|nd|rd|th)$/.test(trimmed) || 
                 /^\d+$/.test(trimmed) || 
                 trimmed.length >= 1 || trimmed.length <= 20;
        },
        message: (formData) => {
          const meetingIteration = formData.meetingIteration;
          
          if (!meetingIteration) {
            return "❌ የስብሰባው ተደጋጋሚነት መግባት አለበት / Meeting iteration is required";
          }
          
          const trimmed = meetingIteration.trim();
          if (trimmed.length < 1) {
            return "❌ የስብሰባ ተደጋጋሚነት ቢያንስ 1 ፊደል ሊኖረው ይገባል / Meeting iteration must be at least 1 character";
          }
          
          if (trimmed.length > 20) {
            return `❌ የስብሰባ ተደጋጋሚነት ከ20 ፊደላት መብለጥ የለበትም / Meeting iteration cannot exceed 20 characters (current: ${trimmed.length})`;
          }
          
          return "❌ Meeting iteration validation failed";
        }
      },
      {
        // Rule 4: Validate minute number format
        validate: (formData) => {
          const decisionTable = formData.decisionTable;
          if (!decisionTable || !Array.isArray(decisionTable)) return true;
          
          return decisionTable.every(entry => {
            if (!entry || !entry.minuteNo || typeof entry.minuteNo !== 'string') return true;
            
            const minuteNo = entry.minuteNo.trim();
            if (minuteNo === '') return true;
            
            // Minute number formats: MIN/2024/001, 2024-001, or simple numbers
            return /^[A-Za-z]{2,6}\/[0-9]{4}\/[0-9]{3,4}$/.test(minuteNo) || 
                   /^[0-9]{4}-[0-9]{3,4}$/.test(minuteNo) || 
                   /^[0-9]{1,6}$/.test(minuteNo) ||
                   /^[A-Za-z0-9.\-/]{2,20}$/.test(minuteNo);
          });
        },
        message: (formData) => {
          const decisionTable = formData.decisionTable;
          if (!decisionTable || !Array.isArray(decisionTable)) return "❌ Minute number validation error";
          
          const invalidMinuteNos = [];
          
          decisionTable.forEach((entry, index) => {
            if (!entry || !entry.minuteNo || typeof entry.minuteNo !== 'string') return;
            
            const minuteNo = entry.minuteNo.trim();
            if (minuteNo === '') return;
            
            if (!/^[A-Za-z]{2,6}\/[0-9]{4}\/[0-9]{3,4}$/.test(minuteNo) && 
                !/^[0-9]{4}-[0-9]{3,4}$/.test(minuteNo) && 
                !/^[0-9]{1,6}$/.test(minuteNo) &&
                !/^[A-Za-z0-9.\-/]{2,20}$/.test(minuteNo)) {
              invalidMinuteNos.push(`ውሳኔ ${index + 1}: የማይሰራ የቃለ ጉባኤ ቁጥር / Invalid minute number: "${minuteNo}"`);
            }
          });
          
          if (invalidMinuteNos.length === 0) return "❌ Minute number validation failed";
          
          return `❌ የማይሰሩ የቃለ ጉባኤ ቁጥሮች / Invalid minute numbers:\n${invalidMinuteNos.map(minute => `• ${minute}`).join('\n')}`;
        }
      },
      {
        // Rule 5: Validate decision status values
        validate: (formData) => {
          const decisionTable = formData.decisionTable;
          if (!decisionTable || !Array.isArray(decisionTable)) return true;
          
          const validStatuses = [
            // English statuses
            'Completed', 'In Progress', 'Pending', 'Delayed', 'Cancelled',
            'Not Started', 'On Hold', 'Under Review', 'Approved', 'Rejected',
            // Amharic statuses
            'ተጠናቅቋል', 'በሂደት ላይ', 'በጥበቃ ላይ', 'ዘግይቷል', 'ተሰርዟል',
            'አልተጀመረም', 'ተይዟል', 'በግምገማ ላይ', 'የተጸድቋል', 'የተቀበለ'
          ];
          
          return decisionTable.every(entry => {
            if (!entry || !entry.status || typeof entry.status !== 'string') return true;
            
            const status = entry.status.trim();
            if (status === '') return true;
            
            return validStatuses.some(valid => 
              status.toLowerCase() === valid.toLowerCase()
            ) || /^[A-Za-z\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F\s]{2,30}$/i.test(status);
          });
        },
        message: (formData) => {
          const decisionTable = formData.decisionTable;
          if (!decisionTable || !Array.isArray(decisionTable)) return "❌ Status validation error";
          
          const validStatuses = [
            'Completed', 'In Progress', 'Pending', 'Delayed', 'Cancelled',
            'Not Started', 'On Hold', 'Under Review', 'Approved', 'Rejected',
            'ተጠናቅቋል', 'በሂደት ላይ', 'በጥበቃ ላይ', 'ዘግይቷል', 'ተሰርዟል',
            'አልተጀመረም', 'ተይዟል', 'በግምገማ ላይ', 'የተጸድቋል', 'የተቀበለ'
          ];
          
          const invalidStatuses = [];
          
          decisionTable.forEach((entry, index) => {
            if (!entry || !entry.status || typeof entry.status !== 'string') return;
            
            const status = entry.status.trim();
            if (status === '') return;
            
            const isValid = validStatuses.some(valid => 
              status.toLowerCase() === valid.toLowerCase()
            ) || /^[A-Za-z\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F\s]{2,30}$/i.test(status);
            
            if (!isValid) {
              invalidStatuses.push(`ውሳኔ ${index + 1}: የማይሰራ ሁኔታ / Invalid status: "${status}" (valid: ${validStatuses.slice(0, 5).join(', ')}...)`);
            }
          });
          
          if (invalidStatuses.length === 0) return "❌ Status validation failed";
          
          return `❌ የማይሰሩ ሁኔታዎች / Invalid statuses:\n${invalidStatuses.map(status => `• ${status}`).join('\n')}`;
        }
      }
    ],
    
    // 3. Field-specific validators
    fieldValidators: {
      meetingIteration: [
        {
          validate: (value) => {
            if (!value) return false;
            
            const trimmed = value.trim();
            return trimmed.length >= 1 && trimmed.length <= 20;
          },
          message: (value) => {
            if (!value) return "❌ የስብሰባው ተደጋጋሚነት መግባት አለበት / Meeting iteration is required";
            
            const trimmed = value.trim();
            if (trimmed.length < 1) {
              return "❌ የስብሰባ ተደጋጋሚነት ቢያንስ 1 ፊደል ሊኖረው ይገባል / Meeting iteration must be at least 1 character";
            }
            
            if (trimmed.length > 20) {
              return `❌ የስብሰባ ተደጋጋሚነት ከ20 ፊደላት መብለጥ የለበትም / Meeting iteration cannot exceed 20 characters (current: ${trimmed.length})`;
            }
            
            return "❌ Meeting iteration validation failed";
          }
        }
      ],
      decisionTable: [
        {
          // Validate maximum entries
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            return value.length <= 100;
          },
          message: (value) => {
            if (value && value.length > 100) {
              return `❌ ከፍተኛው 100 የውሳኔ መግባት / Maximum 100 decision entries allowed: ${value.length}`;
            }
            return "❌ Too many decision entries";
          }
        },
        {
          // Validate decisions description
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(entry => {
              if (!entry || !entry.decisions || typeof entry.decisions !== 'string') return true;
              
              const decisions = entry.decisions.trim();
              if (decisions === '') return true;
              
              return decisions.length >= 10 && decisions.length <= 500;
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Decisions validation error";
            
            const decisionErrors = [];
            
            value.forEach((entry, index) => {
              if (!entry || !entry.decisions || typeof entry.decisions !== 'string') return;
              
              const decisions = entry.decisions.trim();
              if (decisions === '') return;
              
              if (decisions.length < 10) {
                decisionErrors.push(`ውሳኔ ${index + 1}: የውሳኔ ዝርዝር ቢያንስ 10 ፊደላት ሊኖረው ይገባል / Decision description must be at least 10 characters (current: ${decisions.length})`);
              } else if (decisions.length > 500) {
                decisionErrors.push(`ውሳኔ ${index + 1}: የውሳኔ ዝርዝር ከ500 ፊደላት መብለጥ የለበትም / Decision description cannot exceed 500 characters (current: ${decisions.length})`);
              }
            });
            
            if (decisionErrors.length === 0) return "❌ Decisions validation failed";
            
            return `❌ የውሳኔ ዝርዝር ስህተቶች / Decision description errors:\n${decisionErrors.map(dec => `• ${dec}`).join('\n')}`;
          }
        },
        {
          // Validate responsibility field
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(entry => {
              if (!entry || !entry.responsibility || typeof entry.responsibility !== 'string') return true;
              
              const responsibility = entry.responsibility.trim();
              if (responsibility === '') return true;
              
              return responsibility.length >= 2 && responsibility.length <= 100 &&
                     /^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F0-9().,\-&]+$/i.test(responsibility);
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Responsibility validation error";
            
            const responsibilityErrors = [];
            
            value.forEach((entry, index) => {
              if (!entry || !entry.responsibility || typeof entry.responsibility !== 'string') return;
              
              const responsibility = entry.responsibility.trim();
              if (responsibility === '') return;
              
              if (responsibility.length < 2) {
                responsibilityErrors.push(`ውሳኔ ${index + 1}: ሃላፊነት ቢያንስ 2 ፊደላት ሊኖረው ይገባል / Responsibility must be at least 2 characters`);
              } else if (responsibility.length > 100) {
                responsibilityErrors.push(`ውሳኔ ${index + 1}: ሃላፊነት ከ100 ፊደላት መብለጥ የለበትም / Responsibility cannot exceed 100 characters (current: ${responsibility.length})`);
              } else if (!/^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F0-9().,\-&]+$/i.test(responsibility)) {
                responsibilityErrors.push(`ውሳኔ ${index + 1}: የማይፈቀዱ ፊደላት በሃላፊነት / Invalid characters in responsibility`);
              }
            });
            
            if (responsibilityErrors.length === 0) return "❌ Responsibility validation failed";
            
            return `❌ የማይሰሩ ሃላፊነት መዝገቦች / Invalid responsibility entries:\n${responsibilityErrors.map(resp => `• ${resp}`).join('\n')}`;
          }
        },
        {
          // Validate status field length
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(entry => {
              if (!entry || !entry.status || typeof entry.status !== 'string') return true;
              
              const status = entry.status.trim();
              if (status === '') return true;
              
              return status.length >= 2 && status.length <= 30;
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Status validation error";
            
            const statusErrors = [];
            
            value.forEach((entry, index) => {
              if (!entry || !entry.status || typeof entry.status !== 'string') return;
              
              const status = entry.status.trim();
              if (status === '') return;
              
              if (status.length < 2) {
                statusErrors.push(`ውሳኔ ${index + 1}: ሁኔታ ቢያንስ 2 ፊደላት ሊኖረው ይገባል / Status must be at least 2 characters`);
              } else if (status.length > 30) {
                statusErrors.push(`ውሳኔ ${index + 1}: ሁኔታ ከ30 ፊደላት መብለጥ የለበትም / Status cannot exceed 30 characters (current: ${status.length})`);
              }
            });
            
            if (statusErrors.length === 0) return "❌ Status validation failed";
            
            return `❌ የሁኔታ ስህተቶች / Status errors:\n${statusErrors.map(status => `• ${status}`).join('\n')}`;
          }
        },
        {
          // Validate that at least one complete decision exists
          validate: (value) => {
            if (!value || !Array.isArray(value)) return false;
            
            // Check that at least one complete decision exists
            return value.some(entry => {
              if (!entry || typeof entry !== 'object') return false;
              
              const requiredFields = ['minuteNo', 'decisions', 'responsibility', 'status'];
              return requiredFields.every(field => 
                entry[field] && 
                typeof entry[field] === 'string' && 
                entry[field].trim() !== ''
              );
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) {
              return "❌ የውሳኔ መዝገብ ያስፈልጋል / Decision table data is required";
            }
            
            const completeEntries = value.filter(entry => {
              if (!entry || typeof entry !== 'object') return false;
              
              const requiredFields = ['minuteNo', 'decisions', 'responsibility', 'status'];
              return requiredFields.every(field => 
                entry[field] && 
                typeof entry[field] === 'string' && 
                entry[field].trim() !== ''
              );
            });
            
            if (completeEntries.length === 0) {
              return "❌ ቢያንስ አንድ ሙሉ የውሳኔ መግባት መግባት አለበት (ቃለ ጉባኤ ቁጥር, ውሳኔዎች, ሃላፊነት, አፈጻጸም) / At least one complete decision entry is required (Minute Number, Decisions, Responsibility, Status)";
            }
            
            return "❌ Decision table completeness validation failed";
          }
        }
      ]
    }
  },
  
  sections: [
    {
      rows: [
        {
          type: "centered-inline-header",
          label: "ኛው የአመራር ስብሰባ", 
          name: "meetingIteration",
          prefix: "_____" // This represents the input area
        },
        {
          type: "decision-followup-table",
          name: "decisionTable",
          fields: ["minuteNo", "decisions", "responsibility", "status"],
          headers: ["ተ.ቁ", "የስብሰባው ቃለ ጉባኤ ቁጥር", "በስብሰባው ወቅት የተላለፉ ውሳኔዎች", "ሃላፊነት", "አፈጻጸም"]
        }
      ]
    }
  ]
};