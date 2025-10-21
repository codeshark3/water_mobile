// Utility function to test OpenAI integration
import { analyzeTestImage } from "~/services/sync";

export const testOpenAIIntegration = async (imageUri: string) => {
  console.log("Testing OpenAI integration with image:", imageUri);
  
  try {
    const result = await analyzeTestImage(imageUri);
    
    if (result.success) {
      console.log("✅ OpenAI analysis successful!");
      console.log("Analysis result:", result.analysis);
      return result.analysis;
    } else {
      console.error("❌ OpenAI analysis failed:", result.error);
      return null;
    }
  } catch (error) {
    console.error("❌ Error testing OpenAI integration:", error);
    return null;
  }
};

// Example usage:
// import { testOpenAIIntegration } from "~/utils/openai-test";
// const analysis = await testOpenAIIntegration("file://path/to/image.jpg");
