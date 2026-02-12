export const SERVICE_REQUEST = {
  formId: 'SERVICE_REQUEST',
  formName: 'Service Request Form',
  formType: 'service',
  
  // 🔴 NEW: Validation configuration
  validation: {
    // 1. Required fields
    requiredFields: [
      'recipient', 'requestedBy', 'serviceRequested', 'requestDate'
    ],
    
    // 2. Custom validation rules
    customRules: [
      {
        // Rule 1: Validate request number format
        field: 'requestNo',
        validate: (value) => {
          if (!value || typeof value !== 'string') return true;
          const trimmed = value.trim();
          if (trimmed === '') return true;
          
          // Request number format: REQ/2024/001 or similar
          return /^[A-Za-z]{2,4}\/[0-9]{4}\/[0-9]{3,4}$/.test(trimmed) || 
                 /^[A-Za-z0-9./-]{3,20}$/.test(trimmed);
        },
        message: (value) => {
          if (!value || value.trim() === '') {
            return "⚠️ Request number is recommended (format: REQ/2024/001 or similar)";
          }
          return `❌ Invalid request number format: "${value}" (valid: ABC/2024/001 or alphanumeric with ./-)`;
        }
      },
      {
        // Rule 2: Validate registration number format
        field: 'registrationNo',
        validate: (value) => {
          if (!value || typeof value !== 'string') return true;
          const trimmed = value.trim();
          if (trimmed === '') return true;
          
          // Registration number format
          return /^[A-Za-z0-9./-]{3,20}$/.test(trimmed);
        },
        message: (value) => {
          if (!value || value.trim() === '') {
            return true; // Not required
          }
          return `❌ Invalid registration number format: "${value}" (letters, numbers, ., /, - only)`;
        }
      },
      {
        // Rule 3: Validate recipient information
        field: 'recipient',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          return trimmed.length >= 2 && trimmed.length <= 200;
        },
        message: (value) => {
          if (!value || value.trim().length < 2) {
            return "❌ Recipient must be at least 2 characters";
          }
          if (value.trim().length > 200) {
            return `❌ Recipient cannot exceed 200 characters (current: ${value.trim().length})`;
          }
          return "❌ Recipient validation failed";
        }
      },
      {
        // Rule 4: Validate requested by field
        field: 'requestedBy',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          return trimmed.length >= 2 && trimmed.length <= 150;
        },
        message: (value) => {
          if (!value || value.trim().length < 2) {
            return "❌ Requested by must be at least 2 characters";
          }
          if (value.trim().length > 150) {
            return `❌ Requested by cannot exceed 150 characters (current: ${value.trim().length})`;
          }
          return "❌ Requested by validation failed";
        }
      },
      {
        // Rule 5: Validate service requested description
        field: 'serviceRequested',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          // Must have meaningful content, not just spaces
          const words = trimmed.split(/\s+/).filter(word => word.length > 0);
          return words.length >= 3 && trimmed.length <= 1000;
        },
        message: (value) => {
          if (!value) {
            return "❌ Service requested is required";
          }
          const trimmed = value.trim();
          if (trimmed.length < 10) {
            return "❌ Service requested must be at least 10 characters";
          }
          const words = trimmed.split(/\s+/).filter(word => word.length > 0);
          if (words.length < 3) {
            return "❌ Service requested must contain at least 3 words";
          }
          if (trimmed.length > 1000) {
            return `❌ Service requested cannot exceed 1000 characters (current: ${trimmed.length})`;
          }
          return "❌ Service requested validation failed";
        }
      },
      {
        // Rule 6: Validate attached documents format
        field: 'attachedDocuments',
        validate: (value) => {
          if (!value || typeof value !== 'string') return true;
          
          const trimmed = value.trim();
          if (trimmed === '') return true;
          
          // Should contain document titles and page counts
          // Format: "Document Title (5 pages), Another Doc (2 pages)"
          const items = trimmed.split(',').map(item => item.trim());
          
          return items.every(item => {
            if (item === '') return false;
            
            // Check if item contains page count in parentheses
            const hasPageCount = /\([0-9]+\s*pages?\)$/i.test(item) || 
                               /\s+[0-9]+\s+pages?$/i.test(item);
            
            return hasPageCount || item.length >= 3;
          });
        },
        message: (value) => {
          if (!value || value.trim() === '') {
            return true; // Not required
          }
          
          const trimmed = value.trim();
          const items = trimmed.split(',').map(item => item.trim());
          
          const invalidItems = [];
          items.forEach((item, index) => {
            if (item === '') {
              invalidItems.push(`Item ${index + 1}: Empty entry`);
            } else if (item.length < 3) {
              invalidItems.push(`Item ${index + 1}: Too short "${item}" (min 3 chars)`);
            } else if (!/\([0-9]+\s*pages?\)$/i.test(item) && !/\s+[0-9]+\s+pages?$/i.test(item)) {
              invalidItems.push(`Item ${index + 1}: Missing page count in "${item}" (format: "Title (5 pages)")`);
            }
          });
          
          if (invalidItems.length > 0) {
            return `❌ Invalid attached documents format:\n${invalidItems.map(item => `• ${item}`).join('\n')}`;
          }
          
          return "❌ Attached documents validation failed";
        }
      },
      {
        // Rule 7: Validate additional information
        field: 'additionalInfo',
        validate: (value) => {
          if (!value || typeof value !== 'string') return true;
          
          const trimmed = value.trim();
          if (trimmed === '') return true;
          
          return trimmed.length <= 500;
        },
        message: (value) => {
          if (value && value.trim().length > 500) {
            return `❌ Additional information cannot exceed 500 characters (current: ${value.trim().length})`;
          }
          return "❌ Additional information validation failed";
        }
      },
      {
        // Rule 8: Validate request date format
        field: 'requestDate',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          
          // Accept multiple date formats:
          // 1. YY/MM/DD/TIME format (24/01/15/14:30)
          // 2. ISO format (2024-01-15T14:30:00)
          // 3. Simple date (2024-01-15)
          
          // Check YY/MM/DD/TIME format
          if (/^\d{2}\/\d{2}\/\d{2}\/\d{2}:\d{2}$/.test(trimmed)) {
            const parts = trimmed.split('/');
            const year = parseInt('20' + parts[0]);
            const month = parseInt(parts[1]) - 1;
            const day = parseInt(parts[2]);
            const [hours, minutes] = parts[3].split(':').map(Number);
            
            const date = new Date(year, month, day, hours, minutes);
            return !isNaN(date.getTime()) && 
                   date.getFullYear() === year &&
                   date.getMonth() === month &&
                   date.getDate() === day;
          }
          
          // Check other date formats
          const date = new Date(trimmed);
          return !isNaN(date.getTime());
        },
        message: (value) => {
          if (!value) {
            return "❌ Request date is required";
          }
          
          const trimmed = value.trim();
          
          if (!/^\d{2}\/\d{2}\/\d{2}\/\d{2}:\d{2}$/.test(trimmed)) {
            const date = new Date(trimmed);
            if (isNaN(date.getTime())) {
              return `❌ Invalid date format: "${value}" (use YY/MM/DD/TIME or standard date format)`;
            }
          }
          
          return "❌ Request date validation failed";
        }
      },
      {
        // Rule 9: Validate request date is not in future
        field: 'requestDate',
        validate: (value) => {
          if (!value || typeof value !== 'string') return true;
          
          const trimmed = value.trim();
          let date;
          
          // Parse YY/MM/DD/TIME format
          if (/^\d{2}\/\d{2}\/\d{2}\/\d{2}:\d{2}$/.test(trimmed)) {
            const parts = trimmed.split('/');
            const year = parseInt('20' + parts[0]);
            const month = parseInt(parts[1]) - 1;
            const day = parseInt(parts[2]);
            const [hours, minutes] = parts[3].split(':').map(Number);
            date = new Date(year, month, day, hours, minutes);
          } else {
            date = new Date(trimmed);
          }
          
          if (isNaN(date.getTime())) return true;
          
          const today = new Date();
          today.setHours(23, 59, 59, 999);
          
          return date <= today;
        },
        message: (value) => {
          if (!value) return true;
          
          let date;
          const trimmed = value.trim();
          
          if (/^\d{2}\/\d{2}\/\d{2}\/\d{2}:\d{2}$/.test(trimmed)) {
            const parts = trimmed.split('/');
            const year = parseInt('20' + parts[0]);
            const month = parseInt(parts[1]) - 1;
            const day = parseInt(parts[2]);
            const [hours, minutes] = parts[3].split(':').map(Number);
            date = new Date(year, month, day, hours, minutes);
          } else {
            date = new Date(trimmed);
          }
          
          if (isNaN(date.getTime())) return true;
          
          const today = new Date();
          today.setHours(23, 59, 59, 999);
          
          if (date > today) {
            return `❌ Request date cannot be in the future: "${value}"`;
          }
          
          return "❌ Date validation failed";
        }
      },
      {
        // Rule 10: Validate that request date is not too old (e.g., not before 2020)
        field: 'requestDate',
        validate: (value) => {
          if (!value || typeof value !== 'string') return true;
          
          const trimmed = value.trim();
          let date;
          
          if (/^\d{2}\/\d{2}\/\d{2}\/\d{2}:\d{2}$/.test(trimmed)) {
            const parts = trimmed.split('/');
            const year = parseInt('20' + parts[0]);
            const month = parseInt(parts[1]) - 1;
            const day = parseInt(parts[2]);
            const [hours, minutes] = parts[3].split(':').map(Number);
            date = new Date(year, month, day, hours, minutes);
          } else {
            date = new Date(trimmed);
          }
          
          if (isNaN(date.getTime())) return true;
          
          const minDate = new Date('2020-01-01');
          return date >= minDate;
        },
        message: (value) => {
          if (!value) return true;
          
          let date;
          const trimmed = value.trim();
          
          if (/^\d{2}\/\d{2}\/\d{2}\/\d{2}:\d{2}$/.test(trimmed)) {
            const parts = trimmed.split('/');
            const year = parseInt('20' + parts[0]);
            const month = parseInt(parts[1]) - 1;
            const day = parseInt(parts[2]);
            const [hours, minutes] = parts[3].split(':').map(Number);
            date = new Date(year, month, day, hours, minutes);
          } else {
            date = new Date(trimmed);
          }
          
          if (isNaN(date.getTime())) return true;
          
          const minDate = new Date('2020-01-01');
          if (date < minDate) {
            return `❌ Request date cannot be before year 2020: "${value}"`;
          }
          
          return "❌ Date range validation failed";
        }
      }
    ],
    
    // 3. Field-specific validators
    fieldValidators: {
      recipient: [
        {
          validate: (value) => {
            if (!value) return true;
            // Should contain department/organization name
            // FIXED: Escape hyphen or place it at the end of character class
            return /^[A-Za-z0-9\s,.&()-]+$/i.test(value.trim());
          },
          message: "❌ Recipient can only contain letters, numbers, spaces, and basic punctuation"
        }
      ],
      requestedBy: [
        {
          validate: (value) => {
            if (!value) return true;
            // Should be person's name or department
            // FIXED: Escape hyphen or place it at the end
            return /^[A-Za-z\s,.-]+$/i.test(value.trim());
          },
          message: "❌ Requested by can only contain letters, spaces, commas, dots, and dashes"
        }
      ],
      serviceRequested: [
        {
          validate: (value) => {
            if (!value) return true;
            // Should not be all uppercase (shouting)
            const trimmed = value.trim();
            const uppercaseRatio = (trimmed.match(/[A-Z]/g) || []).length / trimmed.length;
            return uppercaseRatio < 0.7;
          },
          message: "❌ Service requested should not be in all uppercase letters"
        },
        {
          validate: (value) => {
            if (!value) return true;
            // Should contain some meaningful keywords
            const keywords = ['service', 'request', 'need', 'require', 'assistance', 'support', 'help', 'maintenance', 'repair', 'installation'];
            const lowerValue = value.toLowerCase();
            return keywords.some(keyword => lowerValue.includes(keyword));
          },
          message: "❌ Service requested should clearly describe the service needed"
        }
      ],
      attachedDocuments: [
        {
          validate: (value) => {
            if (!value || value.trim() === '') return true;
            // Maximum total length
            return value.trim().length <= 300;
          },
          message: (value) => {
            if (value && value.trim().length > 300) {
              return `❌ Attached documents list cannot exceed 300 characters (current: ${value.trim().length})`;
            }
            return "❌ Attached documents length validation failed";
          }
        }
      ],
      requestNo: [
        {
          validate: (value) => {
            if (!value || value.trim() === '') return true;
            // Should be unique-looking
            return value.trim().length >= 5;
          },
          message: (value) => {
            if (value && value.trim().length < 5) {
              return "❌ Request number should be at least 5 characters";
            }
            return "❌ Request number length validation failed";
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
            { label: "Request No.:", name: "requestNo", type: "text" },
            { label: "Registration No.:", name: "registrationNo", type: "text" }
          ]
        },
        {
          label: "1. To:",
          name: "recipient",
          type: "text"
        },
        {
          label: "2. Requested by:",
          name: "requestedBy",
          type: "text"
        },
        {
          label: "3. Service requested:",
          name: "serviceRequested",
          type: "textarea"
        },
        {
          label: "4. Attached documents (Title and No. of pages):",
          name: "attachedDocuments",
          type: "text"
        },
        {
          label: "5. Additional information (if any):",
          name: "additionalInfo",
          type: "text"
        },
        {
          label: "Date of request (YY/MM/DD/TIME):",
          name: "requestDate",
          type: "text" 
        }
      ]
    }
  ]
};