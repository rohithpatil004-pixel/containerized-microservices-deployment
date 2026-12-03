
// Display current date and time
function updateClock() {
    const timeElement = document.getElementById("current-time");

    if (timeElement) {
        timeElement.textContent = new Date().toLocaleString();
    }
}

updateClock();
setInterval(updateClock, 1000);


// Service monitoring
let productOnline = false;
let userOnline = false;

async function checkService(url, statusId, monitorId) {
    const statusElement = document.getElementById(statusId);
    const monitorElement = document.getElementById(monitorId);

    try {
        await fetch(url, {
            mode: "no-cors",
            cache: "no-store"
        });

        statusElement.textContent = "● Running";
        statusElement.className = "running";
        monitorElement.textContent = "Online";

        return true;

    } catch (error) {
        statusElement.textContent = "● Offline";
        statusElement.className = "offline";
        monitorElement.textContent = "Offline";

        return false;
    }
}


// Check both Kubernetes services
async function monitorServices() {
    productOnline = await checkService(
        "http://localhost:3001",
        "product-status",
        "product-monitor"
    );

    userOnline = await checkService(
        "http://localhost:3002",
        "user-status",
        "user-monitor"
    );

    // Update running services count
    const runningCount = document.getElementById("running-count");

    runningCount.textContent =
        Number(productOnline) + Number(userOnline);
}

monitorServices();

setInterval(monitorServices, 5000);


// Service availability chart
const chartCanvas = document.getElementById("serviceChart");

if (chartCanvas && typeof Chart !== "undefined") {

    const serviceChart = new Chart(chartCanvas, {
        type: "line",

        data: {
            labels: [],
            datasets: [
                {
                    label: "Product Service",
                    data: [],
                    borderWidth: 2,
                    tension: 0.3
                },
                {
                    label: "User Service",
                    data: [],
                    borderWidth: 2,
                    tension: 0.3
                }
            ]
        },

        options: {
            responsive: true,

            scales: {
                y: {
                    min: 0,
                    max: 1,
                    ticks: {
                        stepSize: 1,
                        callback: function(value) {
                            return value === 1 ? "Online" : "Offline";
                        }
                    }
                }
            }
        }
    });

    setInterval(() => {
        const currentTime = new Date().toLocaleTimeString();

        serviceChart.data.labels.push(currentTime);

        serviceChart.data.datasets[0].data.push(
            productOnline ? 1 : 0
        );

        serviceChart.data.datasets[1].data.push(
            userOnline ? 1 : 0
        );

        if (serviceChart.data.labels.length > 10) {
            serviceChart.data.labels.shift();

            serviceChart.data.datasets.forEach(dataset => {
                dataset.data.shift();
            });
        }

        serviceChart.update();

    }, 5000);
}
s