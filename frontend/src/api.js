const API_URL = 'http://localhost:8000';

export const analyzeResume = async (resumeFile, jobDescription) => {
    try {
        const formData = new FormData();
        formData.append('resume', resumeFile);
        formData.append('job_description', jobDescription);

        const response = await fetch(`${API_URL}/analyze`, {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || 'Analysis failed');
        }

        return await response.json();
    } catch (error) {
        console.error('Error analyzing resume:', error)
        throw error
    }
}

export const generateRoadmap = async (file, interests) => {
    const formData = new FormData()
    formData.append('resume', file)
    formData.append('interests', interests)

    try {
        const response = await fetch(`${API_URL}/roadmap`, {
            method: 'POST',
            body: formData,
        })

        if (!response.ok) {
            const errorData = await response.json()
            throw new Error(errorData.detail || 'Failed to generate roadmap')
        }

        return await response.json()
    } catch (error) {
        console.error('Error generating roadmap:', error)
        throw error
    }
}
