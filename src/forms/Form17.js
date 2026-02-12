export const INTERNAL_QUALITY_AUDIT = {
  formId: 'INTERNAL_QUALITY_AUDIT',
  formName: 'Internal Quality Audit Form',
  formType: 'audit',
  
  // 🔴 NEW: Validation configuration
  validation: {
    // 1. Required fields
    requiredFields: [
      'auditee', 'auditNumber', 'dateOfAudit', 'auditors', 
      'standard', 'objectives', 'scope', 'auditPlanEntries'
    ],
    
    // 2. Custom validation rules
    customRules: [
      {
        // Rule 1: Validate auditee field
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
        // Rule 2: Validate audit number format
        field: 'auditNumber',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          // Audit number format: AUD/2024/001 or similar
          return /^[A-Za-z]{2,4}\/[0-9]{4}\/[0-9]{3,4}$/.test(trimmed) || 
                 /^[A-Za-z0-9./-]{3,20}$/.test(trimmed);
        },
        message: (value) => {
          if (!value) {
            return "❌ Audit number is required";
          }
          return `❌ Invalid audit number format: "${value}" (valid: AUD/2024/001 or alphanumeric with ./-)`;
        }
      },
      {
        // Rule 3: Validate date of audit
        field: 'dateOfAudit',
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
            return "❌ Date of audit is required";
          }
          
          const date = new Date(value);
          if (isNaN(date.getTime())) {
            return `❌ Invalid date format: "${value}"`;
          }
          
          const today = new Date();
          today.setHours(23, 59, 59, 999);
          
          if (date > today) {
            return `❌ Date of audit cannot be in the future: "${value}"`;
          }
          
          return "❌ Date validation failed";
        }
      },
      {
        // Rule 4: Validate auditors field
        field: 'auditors',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          // Auditors can be names separated by commas
          const auditors = trimmed.split(',').map(a => a.trim()).filter(a => a !== '');
          
          return auditors.length >= 1 && trimmed.length <= 300;
        },
        message: (value) => {
          if (!value) {
            return "❌ Auditors are required";
          }
          
          const trimmed = value.trim();
          const auditors = trimmed.split(',').map(a => a.trim()).filter(a => a !== '');
          
          if (auditors.length === 0) {
            return "❌ At least one auditor must be specified";
          }
          
          if (trimmed.length > 300) {
            return `❌ Auditors list cannot exceed 300 characters (current: ${trimmed.length})`;
          }
          
          return "❌ Auditors validation failed";
        }
      },
      {
        // Rule 5: Validate standard field
        field: 'standard',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          return trimmed.length >= 2 && trimmed.length <= 100;
        },
        message: (value) => {
          if (!value || value.trim().length < 2) {
            return "❌ Standard must be at least 2 characters";
          }
          if (value.trim().length > 100) {
            return `❌ Standard cannot exceed 100 characters (current: ${value.trim().length})`;
          }
          return "❌ Standard validation failed";
        }
      },
      {
        // Rule 6: Validate objectives field
        field: 'objectives',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          // Must have meaningful content
          const words = trimmed.split(/\s+/).filter(word => word.length > 0);
          return words.length >= 3 && trimmed.length <= 1000;
        },
        message: (value) => {
          if (!value) {
            return "❌ Objectives are required";
          }
          
          const trimmed = value.trim();
          if (trimmed.length < 10) {
            return "❌ Objectives must be at least 10 characters";
          }
          
          const words = trimmed.split(/\s+/).filter(word => word.length > 0);
          if (words.length < 3) {
            return "❌ Objectives must contain at least 3 words";
          }
          
          if (trimmed.length > 1000) {
            return `❌ Objectives cannot exceed 1000 characters (current: ${trimmed.length})`;
          }
          
          return "❌ Objectives validation failed";
        }
      },
      {
        // Rule 7: Validate scope field
        field: 'scope',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          // Must have meaningful content
          const words = trimmed.split(/\s+/).filter(word => word.length > 0);
          return words.length >= 3 && trimmed.length <= 1000;
        },
        message: (value) => {
          if (!value) {
            return "❌ Scope is required";
          }
          
          const trimmed = value.trim();
          if (trimmed.length < 10) {
            return "❌ Scope must be at least 10 characters";
          }
          
          const words = trimmed.split(/\s+/).filter(word => word.length > 0);
          if (words.length < 3) {
            return "❌ Scope must contain at least 3 words";
          }
          
          if (trimmed.length > 1000) {
            return `❌ Scope cannot exceed 1000 characters (current: ${trimmed.length})`;
          }
          
          return "❌ Scope validation failed";
        }
      },
      {
        // Rule 8: At least one audit plan entry must be completed
        validate: (formData) => {
          const entries = formData.auditPlanEntries;
          if (!entries || !Array.isArray(entries)) return false;
          
          return entries.some(entry => 
            entry && typeof entry === 'object' && 
            (entry.place || entry.person || entry.dateTime || entry.auditors)
          );
        },
        message: "❌ At least one audit plan entry must be completed"
      },
      {
        // Rule 9: Validate each audit plan entry that has data
        validate: (formData) => {
          const entries = formData.auditPlanEntries;
          if (!entries || !Array.isArray(entries)) return true;
          
          return entries.every((entry, index) => {
            if (!entry || typeof entry !== 'object') return true;
            
            // Check if this entry has any data
            const hasData = Object.values(entry).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return true; // Skip empty entries
            
            // Required fields for non-empty audit plan entries
            const requiredFields = ['place', 'person', 'dateTime', 'auditors'];
            
            return requiredFields.every(field => {
              const fieldValue = entry[field];
              return fieldValue && 
                     typeof fieldValue === 'string' && 
                     fieldValue.trim() !== '';
            });
          });
        },
        message: (formData) => {
          const entries = formData.auditPlanEntries;
          if (!entries || !Array.isArray(entries)) return "❌ Audit plan entries data is invalid";
          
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
              { key: 'place', label: 'Place' },
              { key: 'person', label: 'Person to be contacted' },
              { key: 'dateTime', label: 'Date and Time' },
              { key: 'auditors', label: 'Auditor(s)' }
            ];
            
            const missingFields = [];
            
            requiredFields.forEach(field => {
              const fieldValue = entry[field.key];
              if (!fieldValue || typeof fieldValue !== 'string' || fieldValue.trim() === '') {
                missingFields.push(field.label);
              }
            });
            
            if (missingFields.length > 0) {
              incompleteEntries.push(`Audit Plan Entry ${index + 1}: Missing ${missingFields.join(', ')}`);
            }
          });
          
          if (incompleteEntries.length === 0) return "❌ Audit plan entry validation failed";
          
          return `❌ Incomplete audit plan entries:\n${incompleteEntries.map(entry => `• ${entry}`).join('\n')}`;
        }
      },
      {
        // Rule 10: Validate date and time format in audit plan
        validate: (formData) => {
          const entries = formData.auditPlanEntries;
          if (!entries || !Array.isArray(entries)) return true;
          
          return entries.every(entry => {
            if (!entry || typeof entry !== 'object') return true;
            
            const dateTime = entry.dateTime;
            if (!dateTime || typeof dateTime !== 'string') return true;
            
            const trimmed = dateTime.trim();
            if (trimmed === '') return true;
            
            // Accept various date/time formats
            const date = new Date(trimmed);
            return !isNaN(date.getTime());
          });
        },
        message: (formData) => {
          const entries = formData.auditPlanEntries;
          if (!entries || !Array.isArray(entries)) return "❌ Date/time validation error";
          
          const invalidDates = [];
          
          entries.forEach((entry, index) => {
            if (!entry || typeof entry !== 'object') return;
            
            const dateTime = entry.dateTime;
            if (!dateTime || typeof dateTime !== 'string') return;
            
            const trimmed = dateTime.trim();
            if (trimmed === '') return;
            
            const date = new Date(trimmed);
            if (isNaN(date.getTime())) {
              invalidDates.push(`Audit Plan Entry ${index + 1}: Invalid date/time format "${dateTime}"`);
            }
          });
          
          if (invalidDates.length === 0) return "❌ Date/time validation failed";
          
          return `❌ Invalid date/time entries:\n${invalidDates.map(date => `• ${date}`).join('\n')}`;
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
            // FIXED: Escape hyphen by placing it at the end or beginning
            return /^[A-Za-z0-9\s,.&()-]+$/.test(value.trim());
          },
          message: "❌ Auditee can only contain letters, numbers, spaces, and basic punctuation"
        }
      ],
      auditors: [
        {
          validate: (value) => {
            if (!value) return true;
            // Auditor names should be valid
            const auditors = value.split(',').map(a => a.trim()).filter(a => a !== '');
            // FIXED: Escape hyphen by placing it at the end
            return auditors.every(auditor => /^[A-Za-z\s.-]+$/.test(auditor));
          },
          message: "❌ Auditor names can only contain letters, spaces, dots, and dashes"
        }
      ],
      standard: [
        {
          validate: (value) => {
            if (!value) return true;
            // Common standards: ISO 9001, ISO 14001, etc.
            const commonStandards = ['ISO 9001', 'ISO 14001', 'ISO 45001', 'ISO 27001', 'ISO 22000'];
            const trimmed = value.trim().toUpperCase();
            
            return commonStandards.some(standard => 
              trimmed.includes(standard.toUpperCase())
            ) || /^[A-Za-z0-9\s.-]+$/.test(value.trim());
          },
          message: "❌ Standard should be a recognized standard (e.g., ISO 9001) or use valid characters"
        }
      ],
      auditPlanEntries: [
        {
          // Validate maximum entries
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            return value.length <= 20;
          },
          message: (value, formData) => {
            if (value && value.length > 20) {
              return `❌ Maximum 20 audit plan entries allowed (current: ${value.length})`;
            }
            return "❌ Too many audit plan entries";
          }
        },
        {
          // Validate place field length
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(entry => {
              if (!entry || !entry.place || typeof entry.place !== 'string') return true;
              return entry.place.trim().length <= 100;
            });
          },
          message: (value, formData) => {
            if (!value || !Array.isArray(value)) return "❌ Place field length error";
            
            const longPlaces = [];
            
            value.forEach((entry, index) => {
              if (entry && entry.place && entry.place.trim().length > 100) {
                longPlaces.push(`Entry ${index + 1}: ${entry.place.trim().length} characters (max: 100)`);
              }
            });
            
            if (longPlaces.length === 0) return "❌ Place field length validation failed";
            
            return `❌ Place fields too long:\n${longPlaces.map(place => `• ${place}`).join('\n')}`;
          }
        },
        {
          // Validate person field length
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(entry => {
              if (!entry || !entry.person || typeof entry.person !== 'string') return true;
              return entry.person.trim().length <= 100;
            });
          },
          message: (value, formData) => {
            if (!value || !Array.isArray(value)) return "❌ Person field length error";
            
            const longPersons = [];
            
            value.forEach((entry, index) => {
              if (entry && entry.person && entry.person.trim().length > 100) {
                longPersons.push(`Entry ${index + 1}: ${entry.person.trim().length} characters (max: 100)`);
              }
            });
            
            if (longPersons.length === 0) return "❌ Person field length validation failed";
            
            return `❌ Person fields too long:\n${longPersons.map(person => `• ${person}`).join('\n')}`;
          }
        },
        {
          // Validate auditors field length in plan entries
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(entry => {
              if (!entry || !entry.auditors || typeof entry.auditors !== 'string') return true;
              return entry.auditors.trim().length <= 150;
            });
          },
          message: (value, formData) => {
            if (!value || !Array.isArray(value)) return "❌ Auditors field length error";
            
            const longAuditors = [];
            
            value.forEach((entry, index) => {
              if (entry && entry.auditors && entry.auditors.trim().length > 150) {
                longAuditors.push(`Entry ${index + 1}: ${entry.auditors.trim().length} characters (max: 150)`);
              }
            });
            
            if (longAuditors.length === 0) return "❌ Auditors field length validation failed";
            
            return `❌ Auditors fields too long:\n${longAuditors.map(auditor => `• ${auditor}`).join('\n')}`;
          }
        }
      ]
    }
  },
  
  // Existing sections array
  sections: [
    {
      // Section 1: Top Audit Details (Items 1-7)
      sectionId: "audit_details_top",
      rows: [
        { type: "audit-details-row", name: "auditee", label: "1. AUDITEE:" },
        { type: "audit-details-row", name: "auditNumber", label: "2. AUDIT NUMBER:" },
        { type: "audit-details-row", name: "dateOfAudit", label: "3. DATE OF AUDIT:", inputType: "date" },
        { type: "audit-details-row", name: "auditors", label: "4. AUDITORS:" },
        { type: "audit-details-row", name: "standard", label: "5. STANDARD:" },
        { type: "audit-details-row", name: "objectives", label: "6. OBJECTIVES:", isTextarea: true },
        { type: "audit-details-row", name: "scope", label: "7. SCOPE:", isTextarea: true }
      ]
    },
    {
      // Section 2: The Audit Plan Table (Item 8)
      sectionId: "audit_plan_main",
      rows: [
        {
          type: "audit-plan-table",
          name: "auditPlanEntries",
          // This ensures "8. AUDIT PLAN" is rendered as the header for this block
          label: "8. AUDIT PLAN", 
          headers: [
            "Place",
            "Person to be contacted",
            "Date and Time",
            "Auditor(s)"
          ]
        }
      ]
    }
  ]
};