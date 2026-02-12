// In your form definitions file
export const COMMUNICATION_REPORT = {
    sections: [
      {
       
        rows: [
          {
            type: 'communication-report-form',
            name: 'communication_report'
          }
        ]
      }
    ]
  };
  
  // Default data
  export const FORM58_DEFAULT_DATA = {
    communication_report: {
      currentStep: 1,
      reportTitle: '',
      preparedBy: '',
      preparedDate: '',
      department: '',
      position: '',
      communicationType: '',
      communicationDate: '',
      communicationTime: '',
      subject: '',
      sender: '',
      recipients: '',
      ccTo: '',
      summary: '',
      keyPoints: '',
      decisions: '',
      attachments: '',
      attachmentDescription: '',
      followUpRequired: 'no',
      nextSteps: ''
    }
  };