import React from "react";
import { useOnboardingStore } from "./store";
import { OnboardingLayout } from "./OnboardingLayout";
import StartStep from "./StartStep";
import EmailStep from "./EmailStep";
import OtpStep from "./OtpStep";
import IdentityStep from "./IdentityStep";
import VoicePromptStep from "./VoicePromptStep";
import SignatureStep from "./SignatureStep";
import ReviewStep from "./ReviewStep";

export default function OnboardingFlow() {
    const { currentStep } = useOnboardingStore();

    console.log('OnboardingFlow currentStep:', currentStep);

    let stepComponent;

    if (currentStep === 0) {
        stepComponent = <StartStep />;
    } else if (currentStep === 1) {
        stepComponent = <EmailStep />;
    } else if (currentStep === 2) {
        stepComponent = <OtpStep />;
    } else if (currentStep === 3) {
        stepComponent = <IdentityStep />;
    } else if (currentStep >= 4 && currentStep <= 5) {
        // 2 voice prompts: work (4) and money (5)
        stepComponent = <VoicePromptStep />;
    } else if (currentStep === 6) {
        stepComponent = <SignatureStep />;
    } else {
        stepComponent = <ReviewStep />;
    }

    return (
        <OnboardingLayout>
            {stepComponent}
        </OnboardingLayout>
    );
}

