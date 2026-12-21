import React, { useEffect } from 'react';


function FaviconSwitcher() {
    useEffect(() => {
        const favicon = document.getElementById('favicon');

        const setFaviconBasedOnTheme = () => {
            const prefersDarkTheme = window.matchMedia('(prefers-color-scheme: dark)').matches;
            if (prefersDarkTheme) {
                favicon.href = '%PUBLIC_URL%/favicon-light.ico';
            } else {
                favicon.href = '%PUBLIC_URL%/favicon-dark.ico';
            }
        };

        // Set the favicon based on the current theme preference
        setFaviconBasedOnTheme();

        // Listen for changes in the theme preference
        const themeMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        themeMediaQuery.addEventListener('change', setFaviconBasedOnTheme);

        // Clean up the event listener when the component unmounts
        return () => {
            themeMediaQuery.removeEventListener('change', setFaviconBasedOnTheme);
        };
    }, []);

    return null;
}

export default FaviconSwitcher

