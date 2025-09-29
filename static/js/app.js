/**
 * Web Page Analyzer - Main JavaScript Application
 * Improved version with better separation of concerns
 */

document.addEventListener('DOMContentLoaded', function() {
    // Initialize components
    const analyzeForm = document.getElementById('analyzeForm');
    const batchForm = document.getElementById('batchForm');
    const urlInput = document.getElementById('url');
    const urlsInput = document.getElementById('urls');
    const submitBtn = document.getElementById('submitBtn');
    const batchSubmitBtn = document.getElementById('batchSubmitBtn');
    const resultsDiv = document.getElementById('results');
    
    // Initialize the results renderer
    const resultsRenderer = new ResultsRenderer(resultsDiv);

    // Form submission handler
    analyzeForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const url = urlInput.value.trim();
        if (!url) {
            resultsRenderer.renderError('Please enter a valid URL');
            return;
        }
        
        // Add loading state to button
        setButtonLoading(true);
        
        // Show results container with loading state
        resultsRenderer.show();
        resultsRenderer.renderLoading();
        
        try {
            const formData = new FormData();
            formData.append('url', url);
            
            const response = await fetch('/analyze', {
                method: 'POST',
                body: formData
            });
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const result = await response.json();
            resultsRenderer.renderResults(result);
        } catch (error) {
            console.error('Analysis error:', error);
            resultsRenderer.renderError(`Error: Failed to analyze the page. ${error.message}`);
        } finally {
            // Reset button state
            setButtonLoading(false);
        }
    });

    // Batch form submission handler
    batchForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const urls = urlsInput.value
            .split('\n')
            .map(url => url.trim())
            .filter(url => url.length > 0);
        
        if (urls.length === 0) {
            resultsRenderer.renderError('Please enter at least one URL');
            return;
        }
        
        if (urls.length > 10) {
            resultsRenderer.renderError('Maximum 10 URLs allowed per batch');
            return;
        }
        
        // Add loading state to button
        setBatchButtonLoading(true);
        
        // Show results container with loading state
        resultsRenderer.show();
        resultsRenderer.renderLoading();
        
        try {
            const response = await fetch('/analyze-batch', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ urls: urls })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const data = await response.json();
            resultsRenderer.renderBatchResults(data);
        } catch (error) {
            console.error('Batch analysis error:', error);
            resultsRenderer.renderError(`Error: Failed to analyze URLs. ${error.message}`);
        } finally {
            // Reset button state
            setBatchButtonLoading(false);
        }
    });

    /**
     * Set button loading state using data attributes
     */
    function setButtonLoading(loading) {
        const loadingText = submitBtn.dataset.loadingText || 'Analyzing...';
        const defaultText = submitBtn.dataset.defaultText || 'Analyze Page';
        
        if (loading) {
            submitBtn.disabled = true;
            submitBtn.classList.add('btn-loading');
            submitBtn.textContent = loadingText;
        } else {
            submitBtn.disabled = false;
            submitBtn.classList.remove('btn-loading');
            submitBtn.textContent = defaultText;
        }
    }

    /**
     * Set batch button loading state using data attributes
     */
    function setBatchButtonLoading(loading) {
        const loadingText = batchSubmitBtn.dataset.loadingText || 'Analyzing...';
        const defaultText = batchSubmitBtn.dataset.defaultText || 'Analyze All URLs';
        
        if (loading) {
            batchSubmitBtn.disabled = true;
            batchSubmitBtn.classList.add('btn-loading');
            batchSubmitBtn.textContent = loadingText;
        } else {
            batchSubmitBtn.disabled = false;
            batchSubmitBtn.classList.remove('btn-loading');
            batchSubmitBtn.textContent = defaultText;
        }
    }

    /**
     * Add interactive enhancements
     */
    urlInput.addEventListener('focus', function() {
        this.parentElement.classList.add('focused');
    });

    urlInput.addEventListener('blur', function() {
        this.parentElement.classList.remove('focused');
    });

    urlsInput.addEventListener('focus', function() {
        this.parentElement.classList.add('focused');
    });

    urlsInput.addEventListener('blur', function() {
        this.parentElement.classList.remove('focused');
    });

    /**
     * Add keyboard shortcuts
     */
    document.addEventListener('keydown', function(e) {
        // Ctrl/Cmd + Enter to submit form
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            analyzeForm.dispatchEvent(new Event('submit'));
        }
        
        // Escape to clear form
        if (e.key === 'Escape') {
            urlInput.value = '';
            resultsRenderer.hide();
            urlInput.focus();
        }
    });
});
