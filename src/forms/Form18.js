export const INTERNAL_AUDIT_REPORT = {
  formId: 'INTERNAL_AUDIT_REPORT',
  formName: 'Internal Audit Report',
  formType: 'audit-report',
  
  // 🔴 NEW: Validation configuration
  validation: {
    // 1. Required fields
    requiredFields: [
      'auditee', 'auditProcess', 'shortDescription', 'dateConducted',
      'objectives', 'scope', 'documentsUsed', 'auditPlanRef',
      'strength', 'improvements', 'nonConformities', 'isoRequirements',
      'conclusion', 'leadAuditorName', 'leadSignature', 'reportDate'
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
        // Rule 2: Validate audit process field
        field: 'auditProcess',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          // Must have meaningful content
          const words = trimmed.split(/\s+/).filter(word => word.length > 0);
          return words.length >= 2 && trimmed.length <= 300;
        },
        message: (value) => {
          if (!value) {
            return "❌ Audit process is required";
          }
          
          const trimmed = value.trim();
          if (trimmed.length < 5) {
            return "❌ Audit process must be at least 5 characters";
          }
          
          const words = trimmed.split(/\s+/).filter(word => word.length > 0);
          if (words.length < 2) {
            return "❌ Audit process must contain at least 2 words";
          }
          
          if (trimmed.length > 300) {
            return `❌ Audit process cannot exceed 300 characters (current: ${trimmed.length})`;
          }
          
          return "❌ Audit process validation failed";
        }
      },
      {
        // Rule 3: Validate short description of audit
        field: 'shortDescription',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          // Must have meaningful content
          const words = trimmed.split(/\s+/).filter(word => word.length > 0);
          return words.length >= 5 && trimmed.length <= 1000;
        },
        message: (value) => {
          if (!value) {
            return "❌ Short description of audit is required";
          }
          
          const trimmed = value.trim();
          if (trimmed.length < 20) {
            return "❌ Short description must be at least 20 characters";
          }
          
          const words = trimmed.split(/\s+/).filter(word => word.length > 0);
          if (words.length < 5) {
            return "❌ Short description must contain at least 5 words";
          }
          
          if (trimmed.length > 1000) {
            return `❌ Short description cannot exceed 1000 characters (current: ${trimmed.length})`;
          }
          
          return "❌ Short description validation failed";
        }
      },
      {
        // Rule 4: Validate date audit conducted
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
        // Rule 5: Validate audit objectives
        field: 'objectives',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          // Must have meaningful content
          const words = trimmed.split(/\s+/).filter(word => word.length > 0);
          return words.length >= 3 && trimmed.length <= 800;
        },
        message: (value) => {
          if (!value) {
            return "❌ Audit objectives are required";
          }
          
          const trimmed = value.trim();
          if (trimmed.length < 10) {
            return "❌ Audit objectives must be at least 10 characters";
          }
          
          const words = trimmed.split(/\s+/).filter(word => word.length > 0);
          if (words.length < 3) {
            return "❌ Audit objectives must contain at least 3 distinct items";
          }
          
          if (trimmed.length > 800) {
            return `❌ Audit objectives cannot exceed 800 characters (current: ${trimmed.length})`;
          }
          
          return "❌ Audit objectives validation failed";
        }
      },
      {
        // Rule 6: Validate audit scope
        field: 'scope',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          // Must have meaningful content
          const words = trimmed.split(/\s+/).filter(word => word.length > 0);
          return words.length >= 3 && trimmed.length <= 500;
        },
        message: (value) => {
          if (!value) {
            return "❌ Audit scope is required";
          }
          
          const trimmed = value.trim();
          if (trimmed.length < 10) {
            return "❌ Audit scope must be at least 10 characters";
          }
          
          const words = trimmed.split(/\s+/).filter(word => word.length > 0);
          if (words.length < 3) {
            return "❌ Audit scope must contain at least 3 words";
          }
          
          if (trimmed.length > 500) {
            return `❌ Audit scope cannot exceed 500 characters (current: ${trimmed.length})`;
          }
          
          return "❌ Audit scope validation failed";
        }
      },
      {
        // Rule 7: Validate documents used
        field: 'documentsUsed',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          // Should list documents, can be comma-separated
          const documents = trimmed.split(',').map(doc => doc.trim()).filter(doc => doc !== '');
          
          return documents.length >= 1 && trimmed.length <= 600;
        },
        message: (value) => {
          if (!value) {
            return "❌ Documents used are required";
          }
          
          const trimmed = value.trim();
          const documents = trimmed.split(',').map(doc => doc.trim()).filter(doc => doc !== '');
          
          if (documents.length === 0) {
            return "❌ At least one document must be specified";
          }
          
          if (trimmed.length > 600) {
            return `❌ Documents list cannot exceed 600 characters (current: ${trimmed.length})`;
          }
          
          return "❌ Documents validation failed";
        }
      },
      {
        // Rule 8: Validate audit plan reference
        field: 'auditPlanRef',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          // Could be a reference number or description
          return trimmed.length >= 3 && trimmed.length <= 100;
        },
        message: (value) => {
          if (!value) {
            return "❌ Audit plan reference is required";
          }
          
          const trimmed = value.trim();
          if (trimmed.length < 3) {
            return "❌ Audit plan reference must be at least 3 characters";
          }
          if (trimmed.length > 100) {
            return `❌ Audit plan reference cannot exceed 100 characters (current: ${trimmed.length})`;
          }
          return "❌ Audit plan reference validation failed";
        }
      },
      {
        // Rule 9: Validate strengths
        field: 'strength',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          // Should identify strengths found during audit
          const words = trimmed.split(/\s+/).filter(word => word.length > 0);
          return words.length >= 2 && trimmed.length <= 500;
        },
        message: (value) => {
          if (!value) {
            return "❌ Strengths are required (if none, state 'None identified')";
          }
          
          const trimmed = value.trim();
          if (trimmed.length < 5) {
            return "❌ Strengths must be at least 5 characters";
          }
          
          const words = trimmed.split(/\s+/).filter(word => word.length > 0);
          if (words.length < 2 && trimmed.toLowerCase() !== 'none identified') {
            return "❌ Strengths must contain meaningful content or state 'None identified'";
          }
          
          if (trimmed.length > 500) {
            return `❌ Strengths cannot exceed 500 characters (current: ${trimmed.length})`;
          }
          
          return "❌ Strengths validation failed";
        }
      },
      {
        // Rule 10: Validate potential improvements
        field: 'improvements',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          // Should identify areas for improvement
          const words = trimmed.split(/\s+/).filter(word => word.length > 0);
          return words.length >= 2 && trimmed.length <= 500;
        },
        message: (value) => {
          if (!value) {
            return "❌ Potential improvements are required (if none, state 'None identified')";
          }
          
          const trimmed = value.trim();
          if (trimmed.length < 5) {
            return "❌ Potential improvements must be at least 5 characters";
          }
          
          const words = trimmed.split(/\s+/).filter(word => word.length > 0);
          if (words.length < 2 && trimmed.toLowerCase() !== 'none identified') {
            return "❌ Potential improvements must contain meaningful content or state 'None identified'";
          }
          
          if (trimmed.length > 500) {
            return `❌ Potential improvements cannot exceed 500 characters (current: ${trimmed.length})`;
          }
          
          return "❌ Potential improvements validation failed";
        }
      },
      {
        // Rule 11: Validate agreed non-conformities
        field: 'nonConformities',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          // Should list non-conformities or state none
          const words = trimmed.split(/\s+/).filter(word => word.length > 0);
          return words.length >= 2 && trimmed.length <= 800;
        },
        message: (value) => {
          if (!value) {
            return "❌ Agreed non-conformities are required (if none, state 'None identified')";
          }
          
          const trimmed = value.trim();
          if (trimmed.length < 5) {
            return "❌ Non-conformities must be at least 5 characters";
          }
          
          const words = trimmed.split(/\s+/).filter(word => word.length > 0);
          if (words.length < 2 && trimmed.toLowerCase() !== 'none identified') {
            return "❌ Non-conformities must contain meaningful content or state 'None identified'";
          }
          
          if (trimmed.length > 800) {
            return `❌ Non-conformities cannot exceed 800 characters (current: ${trimmed.length})`;
          }
          
          return "❌ Non-conformities validation failed";
        }
      },
      {
        // Rule 12: Validate excluded ISO requirements
        field: 'isoRequirements',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          // Should list excluded requirements or state none
          return trimmed.length >= 3 && trimmed.length <= 300;
        },
        message: (value) => {
          if (!value) {
            return "❌ Excluded ISO requirements are required (if none, state 'None')";
          }
          
          const trimmed = value.trim();
          if (trimmed.length < 3) {
            return "❌ ISO requirements field must be at least 3 characters";
          }
          if (trimmed.length > 300) {
            return `❌ ISO requirements cannot exceed 300 characters (current: ${trimmed.length})`;
          }
          return "❌ ISO requirements validation failed";
        }
      },
      {
        // Rule 13: Validate conclusion
        field: 'conclusion',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          // Should provide meaningful conclusion
          const words = trimmed.split(/\s+/).filter(word => word.length > 0);
          return words.length >= 5 && trimmed.length <= 1000;
        },
        message: (value) => {
          if (!value) {
            return "❌ Conclusion is required";
          }
          
          const trimmed = value.trim();
          if (trimmed.length < 20) {
            return "❌ Conclusion must be at least 20 characters";
          }
          
          const words = trimmed.split(/\s+/).filter(word => word.length > 0);
          if (words.length < 5) {
            return "❌ Conclusion must contain at least 5 words";
          }
          
          if (trimmed.length > 1000) {
            return `❌ Conclusion cannot exceed 1000 characters (current: ${trimmed.length})`;
          }
          
          return "❌ Conclusion validation failed";
        }
      },
      {
        // Rule 14: Validate lead auditor name
        field: 'leadAuditorName',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          // Should be a full name
          const nameParts = trimmed.split(/\s+/).filter(part => part.length > 0);
          return nameParts.length >= 2 && trimmed.length <= 100;
        },
        message: (value) => {
          if (!value) {
            return "❌ Lead auditor name is required";
          }
          
          const trimmed = value.trim();
          const nameParts = trimmed.split(/\s+/).filter(part => part.length > 0);
          
          if (nameParts.length < 2) {
            return "❌ Please provide full name of lead auditor";
          }
          
          if (trimmed.length > 100) {
            return `❌ Lead auditor name cannot exceed 100 characters (current: ${trimmed.length})`;
          }
          
          return "❌ Lead auditor name validation failed";
        }
      },
      {
        // Rule 15: Validate lead auditor signature
        field: 'leadSignature',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          // Can be signature or initials
          return trimmed.length >= 2 && trimmed.length <= 50;
        },
        message: (value) => {
          if (!value) {
            return "❌ Lead auditor signature is required";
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
        // Rule 16: Validate report date
        field: 'reportDate',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          
          const trimmed = value.trim();
          const date = new Date(trimmed);
          
          if (isNaN(date.getTime())) return false;
          
          // Report date should not be in future
          const today = new Date();
          today.setHours(23, 59, 59, 999);
          
          return date <= today;
        },
        message: (value) => {
          if (!value) {
            return "❌ Report date is required";
          }
          
          const date = new Date(value);
          if (isNaN(date.getTime())) {
            return `❌ Invalid date format: "${value}"`;
          }
          
          const today = new Date();
          today.setHours(23, 59, 59, 999);
          
          if (date > today) {
            return `❌ Report date cannot be in the future: "${value}"`;
          }
          
          return "❌ Report date validation failed";
        }
      },
      {
        // Rule 17: Validate that report date is after audit date
        validate: (formData) => {
          const auditDateStr = formData.dateConducted;
          const reportDateStr = formData.reportDate;
          
          if (!auditDateStr || !reportDateStr) return true;
          
          const auditDate = new Date(auditDateStr);
          const reportDate = new Date(reportDateStr);
          
          if (isNaN(auditDate.getTime()) || isNaN(reportDate.getTime())) return true;
          
          // Report date should be on or after audit date
          return reportDate >= auditDate;
        },
        message: (formData) => {
          const auditDateStr = formData.dateConducted;
          const reportDateStr = formData.reportDate;
          
          if (!auditDateStr || !reportDateStr) {
            return "❌ Date comparison error";
          }
          
          const auditDate = new Date(auditDateStr);
          const reportDate = new Date(reportDateStr);
          
          if (isNaN(auditDate.getTime()) || isNaN(reportDate.getTime())) {
            return "❌ Invalid dates for comparison";
          }
          
          if (reportDate < auditDate) {
            return `❌ Report date (${reportDateStr}) cannot be before audit date (${auditDateStr})`;
          }
          
          return "❌ Date comparison validation failed";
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
      auditProcess: [
        {
          validate: (value) => {
            if (!value) return true;
            // Should contain audit-related terms
            const auditKeywords = ['planning', 'preparation', 'opening', 'execution', 'closing', 'follow-up', 'meeting', 'interview', 'document review', 'observation'];
            const lowerValue = value.toLowerCase();
            return auditKeywords.some(keyword => lowerValue.includes(keyword));
          },
          message: "❌ Audit process should describe the audit methodology used"
        }
      ],
      documentsUsed: [
        {
          validate: (value) => {
            if (!value) return true;
            // Should list actual document types/names
            const commonDocs = ['manual', 'procedure', 'policy', 'form', 'record', 'standard', 'guideline', 'checklist', 'template'];
            const lowerValue = value.toLowerCase();
            return commonDocs.some(doc => lowerValue.includes(doc));
          },
          message: "❌ Documents used should specify document types (e.g., procedures, forms, records)"
        }
      ],
      strength: [
        {
          validate: (value) => {
            if (!value) return true;
            const trimmed = value.trim().toLowerCase();
            if (trimmed === 'none identified') return true;
            
            // Should contain positive audit findings
            const positiveTerms = ['effective', 'efficient', 'compliant', 'adequate', 'proper', 'appropriate', 'suitable', 'meets requirements', 'well documented', 'well maintained'];
            return positiveTerms.some(term => trimmed.includes(term));
          },
          message: "❌ Strengths should describe positive aspects found during the audit"
        }
      ],
      improvements: [
        {
          validate: (value) => {
            if (!value) return true;
            const trimmed = value.trim().toLowerCase();
            if (trimmed === 'none identified') return true;
            
            // Should contain improvement suggestions
            const improvementTerms = ['improve', 'enhance', 'strengthen', 'address', 'consider', 'recommend', 'suggest', 'opportunity'];
            return improvementTerms.some(term => trimmed.includes(term));
          },
          message: "❌ Potential improvements should identify areas for enhancement"
        }
      ],
      nonConformities: [
        {
          validate: (value) => {
            if (!value) return true;
            const trimmed = value.trim().toLowerCase();
            if (trimmed === 'none identified') return true;
            
            // Should contain non-conformity descriptions
            const ncTerms = ['non-conformity', 'nonconformity', 'nc', 'finding', 'issue', 'gap', 'deficiency', 'not compliant', 'does not meet'];
            return ncTerms.some(term => trimmed.includes(term));
          },
          message: "❌ Non-conformities should clearly describe any compliance issues found"
        }
      ],
      isoRequirements: [
        {
          validate: (value) => {
            if (!value) return true;
            const trimmed = value.trim().toLowerCase();
            if (trimmed === 'none') return true;
            
            // Should reference ISO clauses if excluding
            return trimmed.includes('clause') || trimmed.includes('section') || trimmed.includes('requirement');
          },
          message: "❌ Excluded requirements should specify ISO clauses or state 'None'"
        }
      ],
      conclusion: [
        {
          validate: (value) => {
            if (!value) return true;
            // Should contain conclusive language
            const conclusionTerms = ['conclude', 'determine', 'find', 'observe', 'note', 'recommend', 'suggest', 'overall', 'summary'];
            const lowerValue = value.toLowerCase();
            return conclusionTerms.some(term => lowerValue.includes(term));
          },
          message: "❌ Conclusion should provide an overall assessment of the audit"
        }
      ],
      leadAuditorName: [
        {
          validate: (value) => {
            if (!value) return true;
            // Should be a valid name format
            return /^[A-Za-z\s.-]+$/.test(value.trim());
          },
          message: "❌ Lead auditor name can only contain letters, spaces, dots, and dashes"
        }
      ],
      leadSignature: [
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
      sectionId: "audit_report_main",
      rows: [
        { type: "audit-details-row", name: "auditee", label: "1. Auditee:" },
        { type: "audit-details-row", name: "auditProcess", label: "2 Audit process :" },
        { type: "audit-details-row", name: "shortDescription", label: "3. Short Description of the audit:", isTextarea: true },
        { type: "audit-details-row", name: "dateConducted", label: "4. Date Audit conducted:", inputType: "date" },
        { type: "audit-details-row", name: "objectives", label: "5. Objective(s) of the audit:", isTextarea: true },
        { type: "audit-details-row", name: "scope", label: "6 Scope of the audit:", isTextarea: true },
        { type: "audit-details-row", name: "documentsUsed", label: "7. Documents used:", isTextarea: true },
        { type: "audit-details-row", name: "auditPlanRef", label: "8. Audit Plan:" },
        { type: "audit-details-row", label: "9 Findings:" },
        { type: "audit-details-row", name: "strength", label: "9.1 Strength:", isTextarea: true },
        { type: "audit-details-row", name: "improvements", label: "9.2 Potential for Improvements:", isTextarea: true },
        { type: "audit-details-row", name: "nonConformities", label: "9.3 Agreed non-conformities:", isTextarea: true },
        { type: "audit-details-row", name: "isoRequirements", label: "10. Excluded requirements of ISO 9001:2008:" },
        { type: "audit-details-row", name: "conclusion", label: "11. Conclusion:", isTextarea: true }
      ]
    },
    {
      sectionId: "audit_report_footer",
      rows: [
        {
          type: "footer-row",
          cells: [
            { label: "Lead Auditor Name:", name: "leadAuditorName", type: "text" },
            { label: "Signature:", name: "leadSignature", type: "text" },
            { label: "Date:", name: "reportDate", type: "date" }
          ]
        }
      ]
    }
  ]
};