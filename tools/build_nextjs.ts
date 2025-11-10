import { BaseTool, ToolResult } from '../src/workflows/base-tool';

export default class BuildNextJSTool extends BaseTool {
  async execute(workflowName: string): Promise<ToolResult> {
    const startTime = Date.now();
    let output = '';
    let error: string | undefined;
    let success = false;

    try {
      console.log(`🏗️  Building Next.js application (${this.config.params?.env || 'development'})...`);
      
      // Run the build command
      const buildCmd = this.config.params?.env === 'production' 
        ? 'npm run build'
        : 'npm run build:dev';
      
      const { stdout, stderr } = await this.executeCommand(buildCmd);
      
      output = stdout || stderr;
      
      if (stderr && !stderr.includes('warn')) {
        throw new Error(stderr);
      }
      
      success = true;
      console.log('✅ Build completed successfully');
      
    } catch (err) {
      error = err.message;
      console.error('❌ Build failed:', error);
    }

    const duration = Date.now() - startTime;
    
    const result: ToolResult = {
      success,
      output,
      error,
      duration,
      timestamp: new Date().toISOString()
    };

    if (this.config.params?.saveMemory !== false) {
      await this.saveMemory(workflowName, result);
    }

    return result;
  }
}
