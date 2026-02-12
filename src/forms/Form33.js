export const QMS_MONITORING = {
  formId: "FORM_33",
  formName: "QMS Measuring Monitoring and Analysis Table",
  formType: "qms-monitoring",
  
  // 🔴 NEW: Validation configuration
  validation: {
    // 1. Required fields
    requiredFields: [
      'qmsMetrics'
    ],
    
    // 2. Custom validation rules
    customRules: [
      {
        // Rule 1: At least one QMS metric entry must exist
        validate: (formData) => {
          const qmsMetrics = formData.qmsMetrics;
          if (!qmsMetrics || !Array.isArray(qmsMetrics)) return false;
          
          return qmsMetrics.some(entry => 
            entry && typeof entry === 'object' && 
            (entry.processPoint || entry.plannedMeasurement || entry.methodology)
          );
        },
        message: "❌ At least one QMS monitoring metric entry is required"
      },
      {
        // Rule 2: Validate each QMS metric entry that has data
        validate: (formData) => {
          const qmsMetrics = formData.qmsMetrics;
          if (!qmsMetrics || !Array.isArray(qmsMetrics)) return true;
          
          return qmsMetrics.every((entry, index) => {
            if (!entry || typeof entry !== 'object') return true;
            
            // Check if this entry has any data
            const hasData = Object.values(entry).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return true; // Skip empty entries
            
            // Required fields for non-empty entries
            const requiredFields = ['processPoint', 'plannedMeasurement', 'frequency', 
                                   'performedBy', 'methodology', 'objectives'];
            
            return requiredFields.every(field => {
              const fieldValue = entry[field];
              return fieldValue && 
                     typeof fieldValue === 'string' && 
                     fieldValue.trim() !== '';
            });
          });
        },
        message: (formData) => {
          const qmsMetrics = formData.qmsMetrics;
          if (!qmsMetrics || !Array.isArray(qmsMetrics)) return "❌ QMS metrics data is invalid";
          
          const incompleteEntries = [];
          
          qmsMetrics.forEach((entry, index) => {
            if (!entry || typeof entry !== 'object') return;
            
            // Check if entry has any data
            const hasData = Object.values(entry).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return; // Skip empty entries
            
            // Check required fields
            const requiredFields = [
              { key: 'processPoint', label: 'Process Point' },
              { key: 'plannedMeasurement', label: 'Planned Measurement' },
              { key: 'frequency', label: 'Frequency' },
              { key: 'performedBy', label: 'Performed by' },
              { key: 'methodology', label: 'Analysis Methodology' },
              { key: 'objectives', label: 'Quality Objectives' }
            ];
            
            const missingFields = [];
            
            requiredFields.forEach(field => {
              const fieldValue = entry[field.key];
              if (!fieldValue || typeof fieldValue !== 'string' || fieldValue.trim() === '') {
                missingFields.push(field.label);
              }
            });
            
            if (missingFields.length > 0) {
              incompleteEntries.push(`QMS Metric ${index + 1}: Missing ${missingFields.join(', ')}`);
            }
          });
          
          if (incompleteEntries.length === 0) return "❌ QMS metric validation failed";
          
          return `❌ Incomplete QMS metric entries:\n${incompleteEntries.map(entry => `• ${entry}`).join('\n')}`;
        }
      },
      {
        // Rule 3: Validate process point format
        validate: (formData) => {
          const qmsMetrics = formData.qmsMetrics;
          if (!qmsMetrics || !Array.isArray(qmsMetrics)) return true;
          
          const validProcessPoints = [
            'Document Control', 'Records Management', 'Internal Audit', 'Management Review',
            'Corrective Action', 'Preventive Action', 'Risk Management', 'Supplier Evaluation',
            'Customer Feedback', 'Training', 'Non-conformance', 'Calibration',
            'Process Monitoring', 'Product Inspection', 'Service Delivery', 'Quality Planning',
            'Strategic Planning', 'Performance Evaluation', 'Compliance Monitoring',
            // Amharic equivalents
            'የሰነድ ቁጥጥር', 'የመዛግብት አስተዳደር', 'ውስጣዊ ኦዲት', 'አስተዳደር ግምገማ',
            'የትክክለኛነት እርምጃ', 'የመከላከያ እርምጃ', 'አደጋ አስተዳደር', 'አቅራቢ ግምገማ',
            'የደንበኛ አስተያየት', 'ስልጠና', 'የማይጣጣም', 'ማስተካከያ',
            'ሂደት መከታተል', 'ምርት ቁጥጥር', 'አገልግሎት ማቅረብ', 'ጥራት አቀያየር',
            'ስትራቴጂካዊ አቀያየር', 'ውጤታማነት ግምገማ', 'አስፈላጊነት መከታተል'
          ];
          
          return qmsMetrics.every(entry => {
            if (!entry || !entry.processPoint || typeof entry.processPoint !== 'string') return true;
            
            const processPoint = entry.processPoint.trim();
            if (processPoint === '') return true;
            
            return validProcessPoints.some(valid => 
              processPoint.toLowerCase() === valid.toLowerCase()
            ) || /^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F0-9().,\-&]{2,100}$/i.test(processPoint);
          });
        },
        message: (formData) => {
          const qmsMetrics = formData.qmsMetrics;
          if (!qmsMetrics || !Array.isArray(qmsMetrics)) return "❌ Process point validation error";
          
          const invalidProcessPoints = [];
          
          qmsMetrics.forEach((entry, index) => {
            if (!entry || !entry.processPoint || typeof entry.processPoint !== 'string') return;
            
            const processPoint = entry.processPoint.trim();
            if (processPoint === '') return;
            
            if (processPoint.length < 2) {
              invalidProcessPoints.push(`Metric ${index + 1}: Process point must be at least 2 characters`);
            } else if (processPoint.length > 100) {
              invalidProcessPoints.push(`Metric ${index + 1}: Process point cannot exceed 100 characters (current: ${processPoint.length})`);
            } else if (!/^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F0-9().,\-&]{2,100}$/i.test(processPoint)) {
              invalidProcessPoints.push(`Metric ${index + 1}: Invalid characters in process point: "${processPoint.substring(0, 30)}..."`);
            }
          });
          
          if (invalidProcessPoints.length === 0) return "❌ Process point validation failed";
          
          return `❌ Invalid process points:\n${invalidProcessPoints.map(point => `• ${point}`).join('\n')}`;
        }
      },
      {
        // Rule 4: Validate frequency format
        validate: (formData) => {
          const qmsMetrics = formData.qmsMetrics;
          if (!qmsMetrics || !Array.isArray(qmsMetrics)) return true;
          
          const validFrequencies = [
            'Daily', 'Weekly', 'Monthly', 'Quarterly', 'Bi-annually', 'Annually',
            'Continuous', 'On-demand', 'Ad hoc', 'As needed', 'Upon completion',
            'Real-time', 'Shift basis', 'Per batch', 'Per project',
            // Amharic equivalents
            'በየቀኑ', 'በየሳምንቱ', 'በየወሩ', 'በየሩብ ዓመቱ', 'በየግማሽ ዓመቱ', 'በየዓመቱ',
            'ቀጣይነት ያለው', 'በፍላጎት', 'በተፈለገ ጊዜ', 'በተፈለገ መጠን', 'ከተጠናቀቀ በኋላ',
            'በተግባር ጊዜ', 'በተለዋዋጭ መሠረት', 'በእያንዲንደ ስብስብ', 'በእያንዲንደ ፕሮጀክት'
          ];
          
          return qmsMetrics.every(entry => {
            if (!entry || !entry.frequency || typeof entry.frequency !== 'string') return true;
            
            const frequency = entry.frequency.trim();
            if (frequency === '') return true;
            
            return validFrequencies.some(valid => 
              frequency.toLowerCase() === valid.toLowerCase()
            ) || /^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F0-9().,\-/]{2,50}$/i.test(frequency);
          });
        },
        message: (formData) => {
          const qmsMetrics = formData.qmsMetrics;
          if (!qmsMetrics || !Array.isArray(qmsMetrics)) return "❌ Frequency validation error";
          
          const invalidFrequencies = [];
          
          qmsMetrics.forEach((entry, index) => {
            if (!entry || !entry.frequency || typeof entry.frequency !== 'string') return;
            
            const frequency = entry.frequency.trim();
            if (frequency === '') return;
            
            if (frequency.length < 2) {
              invalidFrequencies.push(`Metric ${index + 1}: Frequency must be at least 2 characters`);
            } else if (frequency.length > 50) {
              invalidFrequencies.push(`Metric ${index + 1}: Frequency cannot exceed 50 characters (current: ${frequency.length})`);
            }
          });
          
          if (invalidFrequencies.length === 0) return "❌ Frequency validation failed";
          
          return `❌ Invalid frequencies:\n${invalidFrequencies.map(freq => `• ${freq}`).join('\n')}`;
        }
      },
      {
        // Rule 5: Validate methodology format
        validate: (formData) => {
          const qmsMetrics = formData.qmsMetrics;
          if (!qmsMetrics || !Array.isArray(qmsMetrics)) return true;
          
          return qmsMetrics.every(entry => {
            if (!entry || !entry.methodology || typeof entry.methodology !== 'string') return true;
            
            const methodology = entry.methodology.trim();
            if (methodology === '') return true;
            
            // Allow multiple methodologies separated by commas
            const methodologyParts = methodology.split(/[,&/]/).map(part => part.trim());
            return methodologyParts.every(part => 
              part.length >= 2 && part.length <= 100 &&
              /^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F0-9().,\-/&]+$/i.test(part)
            );
          });
        },
        message: (formData) => {
          const qmsMetrics = formData.qmsMetrics;
          if (!qmsMetrics || !Array.isArray(qmsMetrics)) return "❌ Methodology validation error";
          
          const methodologyErrors = [];
          
          qmsMetrics.forEach((entry, index) => {
            if (!entry || !entry.methodology || typeof entry.methodology !== 'string') return;
            
            const methodology = entry.methodology.trim();
            if (methodology === '') return;
            
            const methodologyParts = methodology.split(/[,&/]/).map(part => part.trim());
            
            methodologyParts.forEach((part, partIndex) => {
              if (part.length < 2) {
                methodologyErrors.push(`Metric ${index + 1}, Method ${partIndex + 1}: Methodology must be at least 2 characters`);
              } else if (part.length > 100) {
                methodologyErrors.push(`Metric ${index + 1}, Method ${partIndex + 1}: Methodology cannot exceed 100 characters (current: ${part.length})`);
              } else if (!/^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F0-9().,\-/&]+$/i.test(part)) {
                methodologyErrors.push(`Metric ${index + 1}, Method ${partIndex + 1}: Invalid characters in methodology: "${part.substring(0, 30)}..."`);
              }
            });
          });
          
          if (methodologyErrors.length === 0) return "❌ Methodology validation failed";
          
          return `❌ Invalid methodologies:\n${methodologyErrors.map(method => `• ${method}`).join('\n')}`;
        }
      }
    ],
    
    // 3. Field-specific validators
    fieldValidators: {
      qmsMetrics: [
        {
          // Validate maximum entries
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            return value.length <= 100;
          },
          message: (value) => {
            if (value && value.length > 100) {
              return `❌ Maximum 100 QMS metric entries allowed (current: ${value.length})`;
            }
            return "❌ Too many QMS metric entries";
          }
        },
        {
          // Validate planned measurement description
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(entry => {
              if (!entry || !entry.plannedMeasurement || typeof entry.plannedMeasurement !== 'string') return true;
              
              const measurement = entry.plannedMeasurement.trim();
              if (measurement === '') return true;
              
              return measurement.length >= 10 && measurement.length <= 300;
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Planned measurement validation error";
            
            const measurementErrors = [];
            
            value.forEach((entry, index) => {
              if (!entry || !entry.plannedMeasurement || typeof entry.plannedMeasurement !== 'string') return;
              
              const measurement = entry.plannedMeasurement.trim();
              if (measurement === '') return;
              
              if (measurement.length < 10) {
                measurementErrors.push(`Metric ${index + 1}: Planned measurement must be at least 10 characters (current: ${measurement.length})`);
              } else if (measurement.length > 300) {
                measurementErrors.push(`Metric ${index + 1}: Planned measurement cannot exceed 300 characters (current: ${measurement.length})`);
              }
            });
            
            if (measurementErrors.length === 0) return "❌ Planned measurement validation failed";
          
            return `❌ Invalid planned measurements:\n${measurementErrors.map(meas => `• ${meas}`).join('\n')}`;
          }
        },
        {
          // Validate performed by field
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(entry => {
              if (!entry || !entry.performedBy || typeof entry.performedBy !== 'string') return true;
              
              const performer = entry.performedBy.trim();
              if (performer === '') return true;
              
              return performer.length >= 2 && performer.length <= 100 &&
                     /^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F0-9().,\-&]+$/i.test(performer);
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Performed by validation error";
            
            const performerErrors = [];
            
            value.forEach((entry, index) => {
              if (!entry || !entry.performedBy || typeof entry.performedBy !== 'string') return;
              
              const performer = entry.performedBy.trim();
              if (performer === '') return;
              
              if (performer.length < 2) {
                performerErrors.push(`Metric ${index + 1}: Performed by must be at least 2 characters`);
              } else if (performer.length > 100) {
                performerErrors.push(`Metric ${index + 1}: Performed by cannot exceed 100 characters (current: ${performer.length})`);
              } else if (!/^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F0-9().,\-&]+$/i.test(performer)) {
                performerErrors.push(`Metric ${index + 1}: Invalid characters in performed by: "${performer.substring(0, 30)}..."`);
              }
            });
            
            if (performerErrors.length === 0) return "❌ Performed by validation failed";
            
            return `❌ Invalid performed by entries:\n${performerErrors.map(perf => `• ${perf}`).join('\n')}`;
          }
        },
        {
          // Validate analyzed by field
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(entry => {
              if (!entry || !entry.analyzedBy || typeof entry.analyzedBy !== 'string') return true;
              
              const analyzer = entry.analyzedBy.trim();
              if (analyzer === '') return true;
              
              return analyzer.length >= 2 && analyzer.length <= 100 &&
                     /^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F0-9().,\-&]+$/i.test(analyzer);
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Analyzed by validation error";
            
            const analyzerErrors = [];
            
            value.forEach((entry, index) => {
              if (!entry || !entry.analyzedBy || typeof entry.analyzedBy !== 'string') return;
              
              const analyzer = entry.analyzedBy.trim();
              if (analyzer === '') return;
              
              if (analyzer.length < 2) {
                analyzerErrors.push(`Metric ${index + 1}: Analyzed by must be at least 2 characters`);
              } else if (analyzer.length > 100) {
                analyzerErrors.push(`Metric ${index + 1}: Analyzed by cannot exceed 100 characters (current: ${analyzer.length})`);
              } else if (!/^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F0-9().,\-&]+$/i.test(analyzer)) {
                analyzerErrors.push(`Metric ${index + 1}: Invalid characters in analyzed by: "${analyzer.substring(0, 30)}..."`);
              }
            });
            
            if (analyzerErrors.length === 0) return "❌ Analyzed by validation failed";
            
            return `❌ Invalid analyzed by entries:\n${analyzerErrors.map(analyzer => `• ${analyzer}`).join('\n')}`;
          }
        },
        {
          // Validate documentation field if provided
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(entry => {
              if (!entry || !entry.documentation || typeof entry.documentation !== 'string') return true;
              
              const documentation = entry.documentation.trim();
              if (documentation === '') return true;
              
              return documentation.length >= 5 && documentation.length <= 200;
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Documentation validation error";
            
            const documentationErrors = [];
            
            value.forEach((entry, index) => {
              if (!entry || !entry.documentation || typeof entry.documentation !== 'string') return;
              
              const documentation = entry.documentation.trim();
              if (documentation === '') return;
              
              if (documentation.length < 5) {
                documentationErrors.push(`Metric ${index + 1}: Documentation must be at least 5 characters`);
              } else if (documentation.length > 200) {
                documentationErrors.push(`Metric ${index + 1}: Documentation cannot exceed 200 characters (current: ${documentation.length})`);
              }
            });
            
            if (documentationErrors.length === 0) return "❌ Documentation validation failed";
            
            return `❌ Invalid documentation entries:\n${documentationErrors.map(doc => `• ${doc}`).join('\n')}`;
          }
        },
        {
          // Validate quality objectives field
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(entry => {
              if (!entry || !entry.objectives || typeof entry.objectives !== 'string') return true;
              
              const objectives = entry.objectives.trim();
              if (objectives === '') return true;
              
              return objectives.length >= 10 && objectives.length <= 500;
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Quality objectives validation error";
            
            const objectiveErrors = [];
            
            value.forEach((entry, index) => {
              if (!entry || !entry.objectives || typeof entry.objectives !== 'string') return;
              
              const objectives = entry.objectives.trim();
              if (objectives === '') return;
              
              if (objectives.length < 10) {
                objectiveErrors.push(`Metric ${index + 1}: Quality objectives must be at least 10 characters (current: ${objectives.length})`);
              } else if (objectives.length > 500) {
                objectiveErrors.push(`Metric ${index + 1}: Quality objectives cannot exceed 500 characters (current: ${objectives.length})`);
              }
            });
            
            if (objectiveErrors.length === 0) return "❌ Quality objectives validation failed";
            
            return `❌ Invalid quality objectives:\n${objectiveErrors.map(obj => `• ${obj}`).join('\n')}`;
          }
        },
        {
          // Validate that at least one complete QMS metric exists
          validate: (value) => {
            if (!value || !Array.isArray(value)) return false;
            
            // Check that at least one complete QMS metric exists
            return value.some(entry => {
              if (!entry || typeof entry !== 'object') return false;
              
              const requiredFields = ['processPoint', 'plannedMeasurement', 'frequency', 
                                     'performedBy', 'methodology', 'objectives'];
              return requiredFields.every(field => 
                entry[field] && 
                typeof entry[field] === 'string' && 
                entry[field].trim() !== ''
              );
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) {
              return "❌ QMS metrics data is required";
            }
            
            const completeEntries = value.filter(entry => {
              if (!entry || typeof entry !== 'object') return false;
              
              const requiredFields = ['processPoint', 'plannedMeasurement', 'frequency', 
                                     'performedBy', 'methodology', 'objectives'];
              return requiredFields.every(field => 
                entry[field] && 
                typeof entry[field] === 'string' && 
                entry[field].trim() !== ''
              );
            });
            
            if (completeEntries.length === 0) {
              return "❌ At least one complete QMS metric entry is required (Process Point, Planned Measurement, Frequency, Performed by, Analysis Methodology, Quality Objectives)";
            }
            
            return "❌ QMS metrics completeness validation failed";
          }
        }
      ]
    }
  },
  
  sections: [
    {
      sectionTitle: "QMS MEASURING MONITORING AND ANALYSIS TABLE",
      rows: [
        {
          type: "qms-analysis-table",
          name: "qmsMetrics",
          fields: [
            "processPoint", 
            "plannedMeasurement", 
            "frequency", 
            "performedBy", 
            "analyzedBy", 
            "methodology", 
            "documentation", 
            "objectives"
          ],
          headers: [
            "Process Point", 
            "Planned Measurement", 
            "Frequency", 
            "Performed by", 
            "Analyzed by", 
            "Analysis Methodology", 
            "Documentation", 
            "Quality Objectives"
          ]
        }
      ]
    }
  ]
};