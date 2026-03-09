# Workflow State Monitoring Interface

## 概述

工作流状态监控接口提供了实时的事件通知系统，允许 UI 组件监控工作流执行的每个阶段。该接口基于 Node.js EventEmitter，提供类型安全的事件处理和灵活的订阅机制。

**验证需求: 12.2, 12.3, 12.4**

## 核心组件

### WorkflowEventEmitter

事件发射器类，提供工作流状态变更的实时通知。

```typescript
import { WorkflowOrchestrator } from './core';

const orchestrator = new WorkflowOrchestrator();
const eventEmitter = orchestrator.getEventEmitter();
```

## 事件类型

### 工作流级别事件

#### 1. WORKFLOW_STARTED
工作流开始执行时触发。

```typescript
eventEmitter.onWorkflowStarted((data) => {
  console.log(`Workflow ${data.workflowId} started`);
  console.log(`Total steps: ${data.totalSteps}`);
});
```

**事件数据:**
```typescript
interface WorkflowStartedEvent {
  workflowId: string;
  timestamp: Date;
  totalSteps: number;
}
```

#### 2. WORKFLOW_STATUS_CHANGED
工作流状态发生变化时触发。

```typescript
eventEmitter.onWorkflowStatusChanged((data) => {
  console.log(`Status changed to: ${data.status}`);
});
```

**事件数据:**
```typescript
interface WorkflowStatusChangedEvent {
  workflowId: string;
  status: 'pending' | 'running' | 'paused' | 'success' | 'failed' | 'cancelled';
  timestamp: Date;
}
```

#### 3. WORKFLOW_COMPLETED
工作流成功完成时触发。

```typescript
eventEmitter.onWorkflowCompleted((data) => {
  console.log(`Workflow completed in ${data.duration}ms`);
  if (data.commit) {
    console.log(`Commit: ${data.commit.hash}`);
  }
  if (data.push) {
    console.log(`Pushed to: ${data.push.url}`);
  }
});
```

**事件数据:**
```typescript
interface WorkflowCompletedEvent {
  workflowId: string;
  duration: number; // milliseconds
  completedSteps: string[];
  timestamp: Date;
  commit?: {
    hash: string;
    message: string;
  };
  push?: {
    url: string;
    branch: string;
  };
}
```

#### 4. WORKFLOW_FAILED
工作流执行失败时触发。

```typescript
eventEmitter.onWorkflowFailed((data) => {
  console.error(`Workflow failed: ${data.error.message}`);
  console.error(`Failed at step: ${data.failedStep}`);
});
```

**事件数据:**
```typescript
interface WorkflowFailedEvent {
  workflowId: string;
  error: Error;
  failedStep?: string;
  completedSteps: string[];
  timestamp: Date;
}
```

#### 5. WORKFLOW_CANCELLED
工作流被取消时触发。

```typescript
eventEmitter.onWorkflowCancelled((data) => {
  console.log('Workflow cancelled');
  console.log(`Completed steps: ${data.completedSteps.join(', ')}`);
});
```

**事件数据:**
```typescript
interface WorkflowCancelledEvent {
  workflowId: string;
  completedSteps: string[];
  timestamp: Date;
}
```

#### 6. WORKFLOW_PAUSED
工作流被暂停时触发。

```typescript
eventEmitter.onWorkflowPaused((data) => {
  console.log('Workflow paused');
  console.log(`Current step: ${data.currentStep}`);
});
```

**事件数据:**
```typescript
interface WorkflowPausedEvent {
  workflowId: string;
  currentStep?: string;
  completedSteps: string[];
  timestamp: Date;
}
```

#### 7. WORKFLOW_RESUMED
工作流恢复执行时触发。

```typescript
eventEmitter.onWorkflowResumed((data) => {
  console.log('Workflow resumed');
});
```

**事件数据:**
```typescript
interface WorkflowResumedEvent {
  workflowId: string;
  timestamp: Date;
}
```

### 步骤级别事件

#### 1. STEP_STARTED
步骤开始执行时触发。

```typescript
eventEmitter.onStepStarted((data) => {
  console.log(`Step ${data.stepIndex + 1}/${data.totalSteps}: ${data.stepName}`);
});
```

**事件数据:**
```typescript
interface StepStartedEvent {
  workflowId: string;
  stepName: string;
  stepIndex: number;
  totalSteps: number;
  timestamp: Date;
}
```

#### 2. STEP_PROGRESS
步骤执行进度更新时触发（可选）。

```typescript
eventEmitter.onStepProgress((data) => {
  console.log(`${data.stepName}: ${data.progress}%`);
  if (data.message) {
    console.log(data.message);
  }
});
```

**事件数据:**
```typescript
interface StepProgressEvent {
  workflowId: string;
  stepName: string;
  progress: number; // 0-100
  message?: string;
  timestamp: Date;
}
```

#### 3. STEP_COMPLETED
步骤成功完成时触发。

```typescript
eventEmitter.onStepCompleted((data) => {
  console.log(`${data.stepName} completed in ${data.duration}ms`);
});
```

**事件数据:**
```typescript
interface StepCompletedEvent {
  workflowId: string;
  stepName: string;
  stepIndex: number;
  totalSteps: number;
  duration: number; // milliseconds
  output?: any;
  timestamp: Date;
}
```

#### 4. STEP_FAILED
步骤执行失败时触发。

```typescript
eventEmitter.onStepFailed((data) => {
  console.error(`${data.stepName} failed: ${data.error.message}`);
});
```

**事件数据:**
```typescript
interface StepFailedEvent {
  workflowId: string;
  stepName: string;
  stepIndex: number;
  error: Error;
  timestamp: Date;
}
```

#### 5. STEP_SKIPPED
步骤被跳过时触发。

```typescript
eventEmitter.onStepSkipped((data) => {
  console.log(`${data.stepName} skipped`);
  if (data.reason) {
    console.log(`Reason: ${data.reason}`);
  }
});
```

**事件数据:**
```typescript
interface StepSkippedEvent {
  workflowId: string;
  stepName: string;
  stepIndex: number;
  reason?: string;
  timestamp: Date;
}
```

## 使用示例

### 示例 1: 基本监控

```typescript
import { WorkflowOrchestrator, WorkflowConfig } from './index';

const orchestrator = new WorkflowOrchestrator();
const eventEmitter = orchestrator.getEventEmitter();

// 监听所有关键事件
eventEmitter.onWorkflowStarted((data) => {
  console.log('Workflow started:', data.workflowId);
});

eventEmitter.onStepStarted((data) => {
  console.log(`Step ${data.stepIndex + 1}: ${data.stepName}`);
});

eventEmitter.onStepCompleted((data) => {
  console.log(`✓ ${data.stepName} completed`);
});

eventEmitter.onWorkflowCompleted((data) => {
  console.log('✓ Workflow completed successfully!');
});

eventEmitter.onWorkflowFailed((data) => {
  console.error('✗ Workflow failed:', data.error.message);
});

// 启动工作流
const config: WorkflowConfig = { /* ... */ };
await orchestrator.startAutoWorkflow(config);
```

### 示例 2: 进度条实现

```typescript
class ProgressBar {
  private currentStep = 0;
  private totalSteps = 0;

  constructor(orchestrator: WorkflowOrchestrator) {
    const eventEmitter = orchestrator.getEventEmitter();

    eventEmitter.onWorkflowStarted((data) => {
      this.totalSteps = data.totalSteps;
      this.render();
    });

    eventEmitter.onStepStarted((data) => {
      this.currentStep = data.stepIndex + 1;
      this.render();
    });
  }

  private render() {
    const progress = (this.currentStep / this.totalSteps) * 100;
    const bar = '█'.repeat(Math.round(progress / 2.5));
    console.log(`[${bar.padEnd(40, '░')}] ${progress.toFixed(0)}%`);
  }
}
```

### 示例 3: UI 状态同步

```typescript
class WorkflowUI {
  private state = {
    status: 'idle',
    currentStep: '',
    progress: 0,
    errors: [],
  };

  constructor(orchestrator: WorkflowOrchestrator) {
    const eventEmitter = orchestrator.getEventEmitter();

    eventEmitter.onWorkflowStarted(() => {
      this.updateState({ status: 'running', progress: 0 });
    });

    eventEmitter.onStepStarted((data) => {
      this.updateState({
        currentStep: data.stepName,
        progress: (data.stepIndex / data.totalSteps) * 100,
      });
    });

    eventEmitter.onWorkflowCompleted(() => {
      this.updateState({ status: 'completed', progress: 100 });
      this.showSuccessNotification();
    });

    eventEmitter.onWorkflowFailed((data) => {
      this.updateState({
        status: 'failed',
        errors: [data.error.message],
      });
      this.showErrorNotification(data.error.message);
    });
  }

  private updateState(updates: Partial<typeof this.state>) {
    this.state = { ...this.state, ...updates };
    this.render();
  }

  private render() {
    // 更新 UI 显示
    console.log('UI State:', this.state);
  }

  private showSuccessNotification() {
    console.log('✓ Workflow completed successfully!');
  }

  private showErrorNotification(message: string) {
    console.error('✗ Error:', message);
  }
}
```

### 示例 4: 事件日志记录

```typescript
class EventLogger {
  private logs: string[] = [];

  constructor(orchestrator: WorkflowOrchestrator) {
    const eventEmitter = orchestrator.getEventEmitter();

    // 监听所有事件类型
    Object.values(WorkflowEventType).forEach((eventType) => {
      eventEmitter.on(eventType, (data: any) => {
        this.log(eventType, data);
      });
    });
  }

  private log(eventType: string, data: any) {
    const timestamp = new Date().toISOString();
    const entry = `[${timestamp}] ${eventType}: ${JSON.stringify(data)}`;
    this.logs.push(entry);
    console.log(entry);
  }

  getLogs(): string[] {
    return [...this.logs];
  }

  exportLogs(filename: string) {
    // 导出日志到文件
    const fs = require('fs');
    fs.writeFileSync(filename, this.logs.join('\n'));
  }
}
```

## 最佳实践

### 1. 错误处理

始终监听失败事件并提供用户友好的错误消息：

```typescript
eventEmitter.onWorkflowFailed((data) => {
  // 记录详细错误
  console.error('Workflow failed:', data.error);
  
  // 显示用户友好的消息
  showUserNotification({
    type: 'error',
    title: 'Workflow Failed',
    message: `Failed at step: ${data.failedStep}`,
    details: data.error.message,
  });
});
```

### 2. 内存管理

在组件卸载时移除事件监听器：

```typescript
class WorkflowMonitor {
  private listeners: Array<() => void> = [];

  constructor(orchestrator: WorkflowOrchestrator) {
    const eventEmitter = orchestrator.getEventEmitter();

    // 保存监听器引用
    const onStarted = (data) => { /* ... */ };
    eventEmitter.onWorkflowStarted(onStarted);
    this.listeners.push(() => eventEmitter.off('workflow:started', onStarted));
  }

  destroy() {
    // 移除所有监听器
    this.listeners.forEach(remove => remove());
    this.listeners = [];
  }
}
```

### 3. 性能优化

对于高频事件（如进度更新），使用节流或防抖：

```typescript
import { throttle } from 'lodash';

const handleProgress = throttle((data: StepProgressEvent) => {
  updateProgressBar(data.progress);
}, 100); // 最多每 100ms 更新一次

eventEmitter.onStepProgress(handleProgress);
```

### 4. 类型安全

使用 TypeScript 类型确保事件处理的正确性：

```typescript
import type {
  WorkflowStartedEvent,
  StepCompletedEvent,
} from './core';

const handleWorkflowStarted = (data: WorkflowStartedEvent) => {
  // TypeScript 会检查 data 的类型
  console.log(data.workflowId, data.totalSteps);
};

eventEmitter.onWorkflowStarted(handleWorkflowStarted);
```

## 集成指南

### React 集成

```typescript
import { useEffect, useState } from 'react';
import { WorkflowOrchestrator } from './core';

function useWorkflowMonitor(orchestrator: WorkflowOrchestrator) {
  const [status, setStatus] = useState('idle');
  const [currentStep, setCurrentStep] = useState('');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const eventEmitter = orchestrator.getEventEmitter();

    const handleStarted = () => setStatus('running');
    const handleStepStarted = (data) => {
      setCurrentStep(data.stepName);
      setProgress((data.stepIndex / data.totalSteps) * 100);
    };
    const handleCompleted = () => setStatus('completed');
    const handleFailed = () => setStatus('failed');

    eventEmitter.onWorkflowStarted(handleStarted);
    eventEmitter.onStepStarted(handleStepStarted);
    eventEmitter.onWorkflowCompleted(handleCompleted);
    eventEmitter.onWorkflowFailed(handleFailed);

    return () => {
      // 清理监听器
      eventEmitter.removeAllListeners();
    };
  }, [orchestrator]);

  return { status, currentStep, progress };
}

// 使用 Hook
function WorkflowPanel({ orchestrator }) {
  const { status, currentStep, progress } = useWorkflowMonitor(orchestrator);

  return (
    <div>
      <div>Status: {status}</div>
      <div>Current Step: {currentStep}</div>
      <div>Progress: {progress}%</div>
    </div>
  );
}
```

### Vue 集成

```typescript
import { ref, onMounted, onUnmounted } from 'vue';
import { WorkflowOrchestrator } from './core';

export function useWorkflowMonitor(orchestrator: WorkflowOrchestrator) {
  const status = ref('idle');
  const currentStep = ref('');
  const progress = ref(0);

  onMounted(() => {
    const eventEmitter = orchestrator.getEventEmitter();

    eventEmitter.onWorkflowStarted(() => {
      status.value = 'running';
    });

    eventEmitter.onStepStarted((data) => {
      currentStep.value = data.stepName;
      progress.value = (data.stepIndex / data.totalSteps) * 100;
    });

    eventEmitter.onWorkflowCompleted(() => {
      status.value = 'completed';
    });

    eventEmitter.onWorkflowFailed(() => {
      status.value = 'failed';
    });
  });

  onUnmounted(() => {
    orchestrator.getEventEmitter().removeAllListeners();
  });

  return { status, currentStep, progress };
}
```

## 故障排除

### 问题 1: 事件未触发

**原因**: 监听器注册在工作流启动之后

**解决方案**: 在启动工作流之前注册所有监听器

```typescript
// ✗ 错误
await orchestrator.startAutoWorkflow(config);
eventEmitter.onWorkflowStarted(() => { /* ... */ }); // 太晚了

// ✓ 正确
eventEmitter.onWorkflowStarted(() => { /* ... */ });
await orchestrator.startAutoWorkflow(config);
```

### 问题 2: 内存泄漏

**原因**: 未移除事件监听器

**解决方案**: 在组件卸载时清理监听器

```typescript
// 保存监听器引用并在适当时机移除
const listener = (data) => { /* ... */ };
eventEmitter.onWorkflowStarted(listener);

// 清理
eventEmitter.off('workflow:started', listener);
// 或移除所有监听器
eventEmitter.removeAllListeners();
```

### 问题 3: 事件处理器中的错误

**原因**: 事件处理器抛出异常

**解决方案**: 在处理器中添加错误处理

```typescript
eventEmitter.onWorkflowStarted((data) => {
  try {
    // 处理事件
    processWorkflowStart(data);
  } catch (error) {
    console.error('Error handling workflow start:', error);
  }
});
```

## API 参考

完整的 API 文档请参考：
- [WorkflowEventEmitter API](./API.md#workfloweventemitter)
- [Event Types](./API.md#event-types)
- [Event Data Interfaces](./API.md#event-data-interfaces)

## 相关文档

- [工作流编排器文档](./WORKFLOW_ORCHESTRATOR.md)
- [UI 集成指南](./UI_INTEGRATION.md)
- [示例代码](../examples/workflow-monitoring-example.ts)
