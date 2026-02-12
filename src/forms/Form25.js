export const COMPLAINT_RESOLUTION = {
  formId: "FORM_25",
  formName: "Complaint Resolution Log",
  formType: "complaint-resolution",
  
  // 🔴 NEW: Validation configuration
  validation: {
    // 1. Required fields
    requiredFields: [
      'department',
      'handlingLog',
      'verifiedBy',
      'verifiedDate'
    ],
    
    // 2. Custom validation rules
    customRules: [
      {
        // Rule 1: At least one complaint handling entry must exist
        validate: (formData) => {
          const handlingLog = formData.handlingLog;
          if (!handlingLog || !Array.isArray(handlingLog)) return false;
          
          return handlingLog.some(entry => 
            entry && typeof entry === 'object' && 
            (entry.organization || entry.complainantName || entry.complaintDetails)
          );
        },
        message: "❌ ቢያንስ አንድ የቅሬታ ምርመራ መግባት አለበት / At least one complaint handling entry is required"
      },
      {
        // Rule 2: Validate each handling entry that has data
        validate: (formData) => {
          const handlingLog = formData.handlingLog;
          if (!handlingLog || !Array.isArray(handlingLog)) return true;
          
          return handlingLog.every((entry, index) => {
            if (!entry || typeof entry !== 'object') return true;
            
            // Check if this entry has any data
            const hasData = Object.values(entry).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return true; // Skip empty entries
            
            // Required fields for non-empty entries
            const requiredFields = ['organization', 'complainantName', 'serviceProduct', 
                                   'complaintDetails', 'complaintDate', 'resolutionDecision', 
                                   'decisionDate', 'investigation'];
            
            return requiredFields.every(field => {
              const fieldValue = entry[field];
              return fieldValue && 
                     typeof fieldValue === 'string' && 
                     fieldValue.trim() !== '';
            });
          });
        },
        message: (formData) => {
          const handlingLog = formData.handlingLog;
          if (!handlingLog || !Array.isArray(handlingLog)) return "❌ Handling log data is invalid";
          
          const incompleteEntries = [];
          
          handlingLog.forEach((entry, index) => {
            if (!entry || typeof entry !== 'object') return;
            
            // Check if entry has any data
            const hasData = Object.values(entry).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return; // Skip empty entries
            
            // Check required fields
            const requiredFields = [
              { key: 'organization', label: 'ተቋም/የስራ ክፍል / Organization/Department' },
              { key: 'complainantName', label: 'የቅሬታ አቅራቢው ስም / Complainant Name' },
              { key: 'serviceProduct', label: 'ቅሬታ የቀረበበት አገልግሎት/ምርት / Service/Product' },
              { key: 'complaintDetails', label: 'የቀረበው ቅሬታ / Complaint Details' },
              { key: 'complaintDate', label: 'ቅሬታ የቀረበበት ቀን / Complaint Date' },
              { key: 'resolutionDecision', label: 'የተሰጠ ውሳኔ / Resolution Decision' },
              { key: 'decisionDate', label: 'ውሳኔ የተሰጠበት ቀን / Decision Date' },
              { key: 'investigation', label: 'ምርመራ / Investigation' }
            ];
            
            const missingFields = [];
            
            requiredFields.forEach(field => {
              const fieldValue = entry[field.key];
              if (!fieldValue || typeof fieldValue !== 'string' || fieldValue.trim() === '') {
                missingFields.push(field.label);
              }
            });
            
            if (missingFields.length > 0) {
              incompleteEntries.push(`የቅሬታ ምርመራ ${index + 1} / Complaint Handling ${index + 1}: የጎዱ መስኮች / Missing fields: ${missingFields.join(', ')}`);
            }
          });
          
          if (incompleteEntries.length === 0) return "❌ Handling entry validation failed";
          
          return `❌ ያልተሟሉ የቅሬታ ምርመራ መዝገቦች / Incomplete complaint handling entries:\n${incompleteEntries.map(entry => `• ${entry}`).join('\n')}`;
        }
      },
      {
        // Rule 3: Validate date sequence (decision date cannot be before complaint date)
        validate: (formData) => {
          const handlingLog = formData.handlingLog;
          if (!handlingLog || !Array.isArray(handlingLog)) return true;
          
          return handlingLog.every(entry => {
            if (!entry || typeof entry !== 'object') return true;
            
            const complaintDateStr = entry.complaintDate;
            const decisionDateStr = entry.decisionDate;
            
            if (!complaintDateStr || !decisionDateStr) return true;
            
            const complaintDate = new Date(complaintDateStr);
            const decisionDate = new Date(decisionDateStr);
            
            if (isNaN(complaintDate.getTime()) || isNaN(decisionDate.getTime())) {
              return true; // Invalid dates will be caught by other validators
            }
            
            return decisionDate >= complaintDate;
          });
        },
        message: (formData) => {
          const handlingLog = formData.handlingLog;
          if (!handlingLog || !Array.isArray(handlingLog)) return "❌ Date sequence validation error";
          
          const dateErrors = [];
          
          handlingLog.forEach((entry, index) => {
            if (!entry || typeof entry !== 'object') return;
            
            const complaintDateStr = entry.complaintDate;
            const decisionDateStr = entry.decisionDate;
            
            if (!complaintDateStr || !decisionDateStr) return;
            
            const complaintDate = new Date(complaintDateStr);
            const decisionDate = new Date(decisionDateStr);
            
            if (!isNaN(complaintDate.getTime()) && !isNaN(decisionDate.getTime())) {
              if (decisionDate < complaintDate) {
                dateErrors.push(
                  `የቅሬታ ምርመራ ${index + 1}: የውሳኔ ቀን (${decisionDateStr}) ከቅሬታ ቀን (${complaintDateStr}) በፊት ሊሆን አይችልም / ` +
                  `Decision date cannot be before complaint date`
                );
              }
            }
          });
          
          if (dateErrors.length === 0) return "❌ Date sequence validation failed";
          
          return `❌ የቀን ቅደም ተከተል ስህተቶች / Date sequence errors:\n${dateErrors.map(error => `• ${error}`).join('\n')}`;
        }
      },
      {
        // Rule 4: Validate verification date is not in the future
        validate: (formData) => {
          const verifiedDate = formData.verifiedDate;
          if (!verifiedDate) return true;
          
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          
          const date = new Date(verifiedDate);
          return !isNaN(date.getTime()) && date <= today;
        },
        message: (formData) => {
          const verifiedDate = formData.verifiedDate;
          
          if (!verifiedDate) return "❌ Verification date is required";
          
          const date = new Date(verifiedDate);
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          
          if (isNaN(date.getTime())) {
            return `❌ Invalid verification date format: "${verifiedDate}"`;
          }
          
          if (date > today) {
            return "❌ Verification date cannot be in the future";
          }
          
          return "❌ Verification date validation failed";
        }
      },
      {
        // Rule 5: Validate department selection
        validate: (formData) => {
          const department = formData.department;
          return department && typeof department === 'string' && department.trim() !== '';
        },
        message: "❌ የስራ ክፍል መምረጥ አለብዎት / Department must be selected"
      }
    ],
    
    // 3. Field-specific validators
    fieldValidators: {
      department: [
        {
          validate: (value) => {
            return value && typeof value === 'string' && value.trim() !== '';
          },
          message: "❌ የስራ ክፍል መምረጥ አለብዎት / Department must be selected"
        }
      ],
      verifiedBy: [
        {
          validate: (value) => {
            if (!value) return false;
            
            const trimmed = value.trim();
            return trimmed.length >= 2 && trimmed.length <= 100;
          },
          message: (value) => {
            if (!value) return "❌ ያረጋገጠው ሃላፊ ስም ያስፈልጋል / Verified by name is required";
            
            const trimmed = value.trim();
            if (trimmed.length < 2) {
              return "❌ የማረጋገጫ ስም ቢያንስ 2 ፊደላት ሊኖረው ይገባል / Name must be at least 2 characters";
            }
            
            if (trimmed.length > 100) {
              return `❌ የማረጋገጫ ስም ከ100 ፊደላት መብለጥ የለበትም / Name cannot exceed 100 characters (current: ${trimmed.length})`;
            }
            
            return "❌ Name validation failed";
          }
        }
      ],
      verifiedSig: [
        {
          validate: (value) => {
            // Signature is optional
            if (!value || value.trim() === '') return true;
            
            const trimmed = value.trim();
            return trimmed.length >= 2 && trimmed.length <= 100;
          },
          message: (value) => {
            if (!value || value.trim() === '') return null;
            
            const trimmed = value.trim();
            if (trimmed.length < 2) {
              return "❌ ፊርማ ቢያንስ 2 ፊደላት ሊኖረው ይገባል / Signature must be at least 2 characters";
            }
            
            if (trimmed.length > 100) {
              return `❌ ፊርማ ከ100 ፊደላት መብለጥ የለበትም / Signature cannot exceed 100 characters (current: ${trimmed.length})`;
            }
            
            return null;
          }
        }
      ],
      verifiedDate: [
        {
          validate: (value) => {
            if (!value) return false;
            
            const date = new Date(value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            return !isNaN(date.getTime()) && date <= today;
          },
          message: (value) => {
            if (!value) return "❌ የማረጋገጫ ቀን ያስፈልጋል / Verification date is required";
            
            const date = new Date(value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (isNaN(date.getTime())) {
              return `❌ የማይሰራ ቀን ቅርጸት / Invalid date format: "${value}"`;
            }
            
            if (date > today) {
              return "❌ የማረጋገጫ ቀን ወደፊት ሊሆን አይችልም / Verification date cannot be in the future";
            }
            
            return "❌ Date validation failed";
          }
        }
      ],
      handlingLog: [
        {
          // Validate maximum entries
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            return value.length <= 100;
          },
          message: (value) => {
            if (value && value.length > 100) {
              return `❌ ከፍተኛው 100 የቅሬታ ምርመራ መግባት / Maximum 100 complaint handling entries allowed: ${value.length}`;
            }
            return "❌ Too many handling entries";
          }
        },
        {
          // Validate organization name format
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(entry => {
              if (!entry || !entry.organization || typeof entry.organization !== 'string') return true;
              
              const org = entry.organization.trim();
              if (org === '') return true;
              
              return org.length >= 2 && org.length <= 200 &&
                     /^[A-Za-z0-9\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F().,\-&]+$/i.test(org);
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Organization name validation error";
            
            const invalidOrgs = [];
            
            value.forEach((entry, index) => {
              if (!entry || !entry.organization || typeof entry.organization !== 'string') return;
              
              const org = entry.organization.trim();
              if (org === '') return;
              
              if (org.length < 2) {
                invalidOrgs.push(`የቅሬታ ምርመራ ${index + 1}: የተቋም ስም ቢያንስ 2 ፊደላት ሊኖረው ይገባል`);
              } else if (org.length > 200) {
                invalidOrgs.push(`የቅሬታ ምርመራ ${index + 1}: የተቋም ስም ከ200 ፊደላት መብለጥ የለበትም (አሁን: ${org.length})`);
              } else if (!/^[A-Za-z0-9\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F().,\-&]+$/i.test(org)) {
                invalidOrgs.push(`የቅሬታ ምርመራ ${index + 1}: የማይፈቀዱ ፊደላት በተቋም ስም`);
              }
            });
            
            if (invalidOrgs.length === 0) return "❌ Organization name validation failed";
            
            return `❌ የማይሰሩ የተቋም ስሞች / Invalid organization names:\n${invalidOrgs.map(org => `• ${org}`).join('\n')}`;
          }
        },
        {
          // Validate phone number format if provided
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(entry => {
              if (!entry || !entry.phone || typeof entry.phone !== 'string') return true;
              
              const phone = entry.phone.trim();
              if (phone === '') return true;
              
              const phoneRegex = /^(\+251|0)?9\d{8}$|^\d{3}[-.\s]?\d{3}[-.\s]?\d{4}$/;
              return phoneRegex.test(phone);
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Phone validation error";
            
            const phoneErrors = [];
            
            value.forEach((entry, index) => {
              if (!entry || !entry.phone || typeof entry.phone !== 'string') return;
              
              const phone = entry.phone.trim();
              if (phone === '') return;
              
              const phoneRegex = /^(\+251|0)?9\d{8}$|^\d{3}[-.\s]?\d{3}[-.\s]?\d{4}$/;
              if (!phoneRegex.test(phone)) {
                phoneErrors.push(`የቅሬታ ምርመራ ${index + 1}: የማይሰራ ስልክ ቁጥር / Invalid phone number: "${phone}"`);
              }
            });
            
            if (phoneErrors.length === 0) return "❌ Phone validation failed";
            
            return `❌ የስልክ ቁጥር ስህተቶች / Phone number errors:\n${phoneErrors.map(error => `• ${error}`).join('\n')}`;
          }
        },
        {
          // Validate complaint details length
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(entry => {
              if (!entry || !entry.complaintDetails || typeof entry.complaintDetails !== 'string') return true;
              
              const details = entry.complaintDetails.trim();
              if (details === '') return true;
              
              return details.length >= 10 && details.length <= 500;
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Complaint details validation error";
            
            const detailErrors = [];
            
            value.forEach((entry, index) => {
              if (!entry || !entry.complaintDetails || typeof entry.complaintDetails !== 'string') return;
              
              const details = entry.complaintDetails.trim();
              if (details === '') return;
              
              if (details.length < 10) {
                detailErrors.push(`የቅሬታ ምርመራ ${index + 1}: የቅሬታ ዝርዝር ቢያንስ 10 ፊደላት ሊኖረው ይገባል (አሁን: ${details.length})`);
              } else if (details.length > 500) {
                detailErrors.push(`የቅሬታ ምርመራ ${index + 1}: የቅሬታ ዝርዝር ከ500 ፊደላት መብለጥ የለበትም (አሁን: ${details.length})`);
              }
            });
            
            if (detailErrors.length === 0) return "❌ Complaint details validation failed";
            
            return `❌ የቅሬታ ዝርዝር ስህተቶች / Complaint details errors:\n${detailErrors.map(detail => `• ${detail}`).join('\n')}`;
          }
        },
        {
          // Validate investigation details length
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(entry => {
              if (!entry || !entry.investigation || typeof entry.investigation !== 'string') return true;
              
              const investigation = entry.investigation.trim();
              if (investigation === '') return true;
              
              return investigation.length >= 10 && investigation.length <= 1000;
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Investigation details validation error";
            
            const investigationErrors = [];
            
            value.forEach((entry, index) => {
              if (!entry || !entry.investigation || typeof entry.investigation !== 'string') return;
              
              const investigation = entry.investigation.trim();
              if (investigation === '') return;
              
              if (investigation.length < 10) {
                investigationErrors.push(`የቅሬታ ምርመራ ${index + 1}: የምርመራ ዝርዝር ቢያንስ 10 ፊደላት ሊኖረው ይገባል (አሁን: ${investigation.length})`);
              } else if (investigation.length > 1000) {
                investigationErrors.push(`የቅሬታ ምርመራ ${index + 1}: የምርመራ ዝርዝር ከ1000 ፊደላት መብለጥ የለበትም (አሁን: ${investigation.length})`);
              }
            });
            
            if (investigationErrors.length === 0) return "❌ Investigation details validation failed";
            
            return `❌ የምርመራ ዝርዝር ስህተቶች / Investigation details errors:\n${investigationErrors.map(inv => `• ${inv}`).join('\n')}`;
          }
        },
        {
          // Validate resolution decision length
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(entry => {
              if (!entry || !entry.resolutionDecision || typeof entry.resolutionDecision !== 'string') return true;
              
              const decision = entry.resolutionDecision.trim();
              if (decision === '') return true;
              
              return decision.length >= 10 && decision.length <= 500;
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Resolution decision validation error";
            
            const decisionErrors = [];
            
            value.forEach((entry, index) => {
              if (!entry || !entry.resolutionDecision || typeof entry.resolutionDecision !== 'string') return;
              
              const decision = entry.resolutionDecision.trim();
              if (decision === '') return;
              
              if (decision.length < 10) {
                decisionErrors.push(`የቅሬታ ምርመራ ${index + 1}: የውሳኔ ዝርዝር ቢያንስ 10 ፊደላት ሊኖረው ይገባል (አሁን: ${decision.length})`);
              } else if (decision.length > 500) {
                decisionErrors.push(`የቅሬታ ምርመራ ${index + 1}: የውሳኔ ዝርዝር ከ500 ፊደላት መብለጥ የለበትም (አሁን: ${decision.length})`);
              }
            });
            
            if (decisionErrors.length === 0) return "❌ Resolution decision validation failed";
            
            return `❌ የውሳኔ ዝርዝር ስህተቶች / Resolution decision errors:\n${decisionErrors.map(decision => `• ${decision}`).join('\n')}`;
          }
        }
      ]
    }
  },
  
  sections: [
    {
      rows: [
        {
          type: "instruction-inline",
          label: "የስራ ክፍል / Department",
          name: "department",
        },
        {
          type: "complaint-handling-table",
          name: "handlingLog",
          headers: [
            "ተ.ቁ",
            "ተቋም/የስራ ክፍል",
            "የቅሬታ አቅራቢው ስም",
            "አድራሻ", // Parent for City and Phone
            "ቅሬታ የቀረበበት አገልግሎት/ምርት",
            "የቀረበው ቅሬታ",
            "ቅሬታ የቀረበበት ቀን",
            "ቅሬታውን በማጣራት የተሰጠ ውሳኔ",
            "ውሳኔ የተሰጠበት ቀን",
            "ምርመራ"
          ]
        },
        {
          type: "footer-verification",
          fields: [
            { label: "ያረጋገጠው ሃላፊ ስም / Verified by Name:", name: "verifiedBy"},
            { label: "ፊርማ / Signature:", name: "verifiedSig",},
            { label: "ቀን / Date:", name: "verifiedDate", isDate: true }
          ]
        }
      ]
    }
  ]
};