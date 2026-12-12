// Public UI settings only. Workflow requests go through the backend API.
const config = {
  POLL_INTERVAL: 3000,
  POLL_TIMEOUT: 900000,
  MOCK_ENABLED: false,
  MOCK_DELAYS: {
    startWorkflow: 1500,
    processing: 3000,
    generatePreview: 4000,
    userAction: 1500,
    finalResult: 3000,
  },
  APP_NAME: 'WorkflowStudio',
  APP_SUBTITLE: 'AI 内容生成工作台',
  STORAGE_PREFIX: 'wfs_',
  MAX_HISTORY_MESSAGES: 100,
  MAX_TASK_RECORDS: 50,
}

export default config
