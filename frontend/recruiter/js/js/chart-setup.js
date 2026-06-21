document.addEventListener('DOMContentLoaded', async function () {
    const token = localStorage.getItem('authToken');

    try {
        const response = await fetch('/api/dashboard/analytics', {
            headers: { Authorization: `Bearer ${token}` }
        });
        const data = await response.json();
        const analytics = data.analytics || {};

        const funnelStats = analytics.funnelStats || {};
        const departmentStats = analytics.departmentStats || [];
        const companySelections = analytics.companySelections || [];
        const companyApplications = analytics.companyApplications || [];
        const selectionTrend = analytics.selectionTrend || [];

        document.getElementById('aptitudeCleared').textContent = funnelStats.aptitudeCleared || 0;
        document.getElementById('gdCleared').textContent = funnelStats.gdCleared || 0;
        document.getElementById('interviewCleared').textContent = funnelStats.interviewCleared || 0;
        document.getElementById('finalSelections').textContent = funnelStats.finalSelections || 0;

        const funnelCtx = document.getElementById('funnelChart').getContext('2d');
        const funnelGradient = funnelCtx.createLinearGradient(0, 0, 400, 0);
        funnelGradient.addColorStop(0, '#2563EB');
        funnelGradient.addColorStop(1, '#6366F1');

        new Chart(funnelCtx, {
            type: 'bar',
            data: {
                labels: ['Applied', 'Aptitude Cleared', 'GD Cleared', 'Interview Cleared', 'Final Selection'],
                datasets: [{
                    label: 'Students',
                    data: [
                        funnelStats.applied || 0,
                        funnelStats.aptitudeCleared || 0,
                        funnelStats.gdCleared || 0,
                        funnelStats.interviewCleared || 0,
                        funnelStats.finalSelections || 0
                    ],
                    backgroundColor: funnelGradient,
                    borderRadius: 10,
                    barThickness: 30
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } }
            }
        });

        const deptCtx = document.getElementById('deptChart');
        new Chart(deptCtx, {
            type: 'doughnut',
            data: {
                labels: departmentStats.map(item => item.department),
                datasets: [{
                    data: departmentStats.map(item => Number(item.placementRate || 0)),
                    backgroundColor: ['#2563eb', '#7c3aed', '#ec4899', '#f59e0b', '#10b981'],
                    hoverOffset: 15
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '70%'
            }
        });

        const companyCtx = document.getElementById('companyChart').getContext('2d');
        new Chart(companyCtx, {
            type: 'bar',
            data: {
                labels: companySelections.map(item => item.name),
                datasets: [{
                    label: 'Selections',
                    data: companySelections.map(item => item.count),
                    backgroundColor: '#10b981'
                }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        });

        const applicationCompanyCtx = document.getElementById('applicationCompanyChart').getContext('2d');
        new Chart(applicationCompanyCtx, {
            type: 'bar',
            data: {
                labels: companyApplications.map(item => item.name),
                datasets: [{
                    label: 'Applications',
                    data: companyApplications.map(item => item.applications),
                    backgroundColor: '#f59e0b'
                }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        });

        const trendCtx = document.getElementById('trendChart').getContext('2d');
        const areaGradient = trendCtx.createLinearGradient(0, 0, 0, 400);
        areaGradient.addColorStop(0, 'rgba(37, 99, 235, 0.3)');
        areaGradient.addColorStop(1, 'rgba(37, 99, 235, 0)');

        new Chart(trendCtx, {
            type: 'line',
            data: {
                labels: selectionTrend.map(item => item.month),
                datasets: [{
                    label: 'Applications per Month',
                    data: selectionTrend.map(item => item.count),
                    borderColor: '#2563eb',
                    backgroundColor: areaGradient,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });
    } catch (error) {
        console.error('Failed to load analytics:', error);
    }
});