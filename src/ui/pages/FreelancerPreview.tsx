"use client";

import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

// This component immediately redirects to ClientRequestView in preview mode
function FreelancerPreview() {
    const navigate = useNavigate();
    const location = useLocation();
    const quoteData = location.state?.quoteData;

    useEffect(() => {
        // Redirect to ClientRequestView with previewMode flag
        navigate('/request-view/freelancer', {
            replace: true,
            state: {
                previewMode: true,
                quoteData
            }
        });
    }, [navigate, quoteData]);

    // Return null while redirecting
    return null;
}

export default FreelancerPreview;
