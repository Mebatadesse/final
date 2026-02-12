export const FILE_CLOSING = {
  formId: 'FILE_CLOSING',
  formName: 'File Closing Form',
  formType: 'closing',
  
  // 🔴 NEW: Validation configuration
  validation: {
    // 1. Required fields
    requiredFields: [
      'closingReason', 'authorizedBy', 'dateClosed', 'successiveFileNo', 
      'custodianName', 'custodianSignature'
    ],
    
    // 2. Custom validation rules
    customRules: [
      {
        // Rule 1: Validate closing reason length
        field: 'closingReason',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          return value.trim().length >= 10 && value.trim().length <= 1000;
        },
        message: (value) => {
          if (!value || value.trim().length < 10) {
            return "❌ Closing reason must be at least 10 characters";
          }
          if (value.trim().length > 1000) {
            return `❌ Closing reason cannot exceed 1000 characters (current: ${value.trim().length})`;
          }
          return "❌ Closing reason validation failed";
        }
      },
      {
        // Rule 2: Validate authorized by
        field: 'authorizedBy',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          return value.trim().length >= 2 && value.trim().length <= 100;
        },
        message: (value) => {
          if (!value || value.trim().length < 2) {
            return "❌ Authorized by must be at least 2 characters";
          }
          if (value.trim().length > 100) {
            return `❌ Authorized by cannot exceed 100 characters (current: ${value.trim().length})`;
          }
          return "❌ Authorized by validation failed";
        }
      },
      {
        // Rule 3: Validate date is not in future
        field: 'dateClosed',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const date = new Date(value);
          if (isNaN(date.getTime())) return false;
          
          const today = new Date();
          today.setHours(23, 59, 59, 999);
          
          return date <= today;
        },
        message: (value) => {
          if (!value) {
            return "❌ Date closed is required";
          }
          
          const date = new Date(value);
          if (isNaN(date.getTime())) {
            return `❌ Invalid date format: "${value}"`;
          }
          
          const today = new Date();
          today.setHours(23, 59, 59, 999);
          
          if (date > today) {
            return `❌ Date closed cannot be in the future: "${value}"`;
          }
          
          return "❌ Date validation failed";
        }
      },
      {
        // Rule 4: Validate successive file number format
        field: 'successiveFileNo',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          return /^[A-Za-z0-9./-]+$/.test(value.trim());
        },
        message: (value) => {
          if (!value) {
            return "❌ Successive file number is required";
          }
          if (!/^[A-Za-z0-9./-]+$/.test(value.trim())) {
            return `❌ Invalid file number format: "${value}" (letters, numbers, ., /, - only)`;
          }
          return "❌ File number validation failed";
        }
      },
      {
        // Rule 5: Validate custodian name
        field: 'custodianName',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          return value.trim().length >= 2 && value.trim().length <= 100;
        },
        message: (value) => {
          if (!value || value.trim().length < 2) {
            return "❌ Custodian name must be at least 2 characters";
          }
          if (value.trim().length > 100) {
            return `❌ Custodian name cannot exceed 100 characters (current: ${value.trim().length})`;
          }
          return "❌ Custodian name validation failed";
        }
      },
      {
        // Rule 6: Validate custodian signature
        field: 'custodianSignature',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          return value.trim().length >= 2 && value.trim().length <= 50;
        },
        message: (value) => {
          if (!value || value.trim().length < 2) {
            return "❌ Signature must be at least 2 characters";
          }
          if (value.trim().length > 50) {
            return `❌ Signature cannot exceed 50 characters (current: ${value.trim().length})`;
          }
          return "❌ Signature validation failed";
        }
      }
    ],
    
    // 3. Field-specific validators
    fieldValidators: {
      closingReason: [
        {
          validate: (value) => {
            if (!value) return true;
            // Check for reasonable content (not just spaces or repetitive characters)
            const words = value.trim().split(/\s+/).filter(word => word.length > 0);
            return words.length >= 3;
          },
          message: "❌ Please provide a more detailed reason (at least 3 words)"
        }
      ],
      authorizedBy: [
        {
          validate: (value) => {
            if (!value) return true;
            return /^[A-Za-z\s.-]+$/.test(value.trim());
          },
          message: "❌ Authorized by can only contain letters, spaces, ., -"
        }
      ],
      successiveFileNo: [
        {
          validate: (value) => {
            if (!value) return true;
            // File number should have reasonable length
            return value.trim().length >= 3 && value.trim().length <= 50;
          },
          message: (value) => {
            if (value && value.trim().length < 3) {
              return "❌ File number must be at least 3 characters";
            }
            if (value && value.trim().length > 50) {
              return `❌ File number cannot exceed 50 characters (current: ${value.trim().length})`;
            }
            return "❌ File number length validation failed";
          }
        }
      ],
      custodianName: [
        {
          validate: (value) => {
            if (!value) return true;
            return /^[A-Za-z\s.-]+$/.test(value.trim());
          },
          message: "❌ Custodian name can only contain letters, spaces, ., -"
        }
      ],
      custodianSignature: [
        {
          validate: (value) => {
            if (!value) return true;
            // Signature can contain initials, which might be separated by dots
            return /^[A-Za-z\s.]+$/.test(value.trim());
          },
          message: "❌ Signature can only contain letters, spaces, and dots"
        }
      ],
      dateClosed: [
        {
          validate: (value) => {
            if (!value) return true;
            
            // Check if date is not too old (e.g., not before 2000)
            const date = new Date(value);
            const minDate = new Date('2000-01-01');
            
            return date >= minDate;
          },
          message: (value) => {
            if (value) {
              const date = new Date(value);
              const minDate = new Date('2000-01-01');
              
              if (date < minDate) {
                return `❌ Date closed cannot be before year 2000: "${value}"`;
              }
            }
            return "❌ Date range validation failed";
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
          type: "closed-file-layout",
          titleAmharic: "የተዘጋ ፋይል",
          titleEnglish: "Closed File",
          warningAmharic: "ከዚህ ፋይል ጋር ሰነድ ማያያዝ ወይም መጨመር ክልክል ነው",
          warningEnglish: "Records or Documents shall not be added to this File",
          fields: [
            { label: "1. የፋይሉ መዝጊያ ምክንያት / Reason(s) for closing this File", name: "closingReason", type: "textarea" },
            { label: "2. የዘጋው አካል ስልጣን / Closure is authorized by", name: "authorizedBy", type: "text" },
            { label: "3. የተዘጋበት ቀን / Date closed", name: "dateClosed", type: "date" },
            { label: "4. ተከታይ የፋይል ቁጥር / The successive File Number", name: "successiveFileNo", type: "text" }
          ],
          footer: [
            { label: "5. የፋይል ደህንነት ጠባቂ ስም / Name of the Custodian", name: "custodianName", type: "text" },
            { label: "ፊርማ / Signature", name: "custodianSignature", type: "text" }
          ]
        }
      ]
    }
  ]
};