import type { Story, StoryDefault } from "@ladle/react";
import PageLoadingIndicator from "./PageLoadingIndicator";

export default {
  title: "Molecules / PageLoadingIndicator",
} satisfies StoryDefault;
export const Default: Story = () => <PageLoadingIndicator />;
