const video = document.getElementById("video");
const cameraPlaceholder = document.getElementById("cameraPlaceholder");
const startCamera = document.getElementById("startCamera");
const stopCamera = document.getElementById("stopCamera");
const captureButton = document.getElementById("captureButton");
const cameraTitle = document.getElementById("cameraTitle");
const cameraDescription = document.getElementById("cameraDescription");
const stepNumber = document.getElementById("stepNumber");
const environment = document.getElementById("environment");
const selfie = document.getElementById("selfie");
const resetButton = document.getElementById("resetButton");
const locationName = document.getElementById("locationName");
const coordinates = document.getElementById("coordinates");
const headerLocation = document.getElementById("headerLocation");

let cameraStream = null;
let environmentPhoto = null;
let selfiePhoto = null;
let currentStep = 1;
let latitude = null;
let longitude = null;
let currentLocation = "Localização não encontrada";

startCamera.addEventListener(
    "click",
    async function () {
        await openCamera(
            currentStep === 1
                ? "environment"
                : "user"
        );
    }
);

async function openCamera(cameraType) {
    try {
        if (cameraStream) {
            cameraStream
                .getTracks()
                .forEach(track => track.stop());
        }

        cameraStream =
            await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: cameraType
                },
                audio: false
            });

        video.srcObject = cameraStream;
        video.style.display = "block";
        cameraPlaceholder.style.display = "none";
        startCamera.disabled = true;
        stopCamera.disabled = false;
        captureButton.disabled = false;

    } catch (error) {
        console.error(error);

        alert(
            "Não foi possível acessar a câmera. Permita o acesso no navegador."
        );
    }
}

stopCamera.addEventListener(
    "click",
    stopCameraFunction
);

function stopCameraFunction() {
    if (cameraStream) {
        cameraStream
            .getTracks()
            .forEach(track => track.stop());

        cameraStream = null;
    }

    video.srcObject = null;
    video.style.display = "none";
    cameraPlaceholder.style.display = "flex";
    startCamera.disabled = false;
    stopCamera.disabled = true;
    captureButton.disabled = true;
}

captureButton.addEventListener(
    "click",
    function () {
        if (!video.videoWidth || !video.videoHeight) {
            alert("A câmera ainda não está pronta.");
            return;
        }

        const canvas =
            document.createElement("canvas");

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        const context =
            canvas.getContext("2d");

        context.drawImage(
            video,
            0,
            0,
            canvas.width,
            canvas.height
        );

        const photo =
            canvas.toDataURL(
                "image/jpeg",
                0.9
            );

        if (currentStep === 1) {
            environmentPhoto = photo;

            showPhoto(
                environment,
                photo,
                "Ambiente"
            );

            currentStep = 2;
            stepNumber.innerText = "02";

            cameraTitle.innerText =
                "Agora, mostre você";

            cameraDescription.innerText =
                "Tire uma selfie";

            openCamera("user");

            return;
        }

        if (currentStep === 2) {
            selfiePhoto = photo;

            showPhoto(
                selfie,
                photo,
                "Selfie"
            );

            currentStep = 3;

            cameraTitle.innerText =
                "Tudo pronto!";

            cameraDescription.innerText =
                "Seu Now está pronto";

            stopCameraFunction();
        }
    }
);

function showPhoto(
    element,
    photo,
    label
) {
    element.innerHTML = "";

    const image =
        document.createElement("img");

    image.src = photo;
    image.alt = label;

    element.appendChild(image);

    element.classList.remove("empty");
}

resetButton.addEventListener(
    "click",
    function () {
        environmentPhoto = null;
        selfiePhoto = null;
        currentStep = 1;

        environment.innerHTML = `
            <div>
                <span>01</span>
                <p>Ambiente</p>
            </div>
        `;

        selfie.innerHTML = `
            <div>
                <span>02</span>
                <p>Selfie</p>
            </div>
        `;

        environment.classList.add("empty");
        selfie.classList.add("empty");

        stepNumber.innerText = "01";

        cameraTitle.innerText =
            "Primeiro, mostre o lugar";

        cameraDescription.innerText =
            "Tire uma foto do ambiente";

        startCamera.disabled = false;
    }
);

function getLocation() {
    if (!navigator.geolocation) {
        locationName.innerText =
            "Localização não disponível";

        coordinates.innerText =
            "Seu navegador não suporta GPS";

        headerLocation.innerText =
            "GPS indisponível";

        return;
    }

    locationName.innerText =
        "Encontrando localização...";

    coordinates.innerText =
        "Aguarde o GPS";

    navigator.geolocation.getCurrentPosition(
        function (position) {
            latitude =
                position.coords.latitude;

            longitude =
                position.coords.longitude;

            coordinates.innerText =
                `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;

            getPlaceName(
                latitude,
                longitude
            );
        },
        function (error) {
            console.error(error);

            locationName.innerText =
                "Não foi possível encontrar";

            coordinates.innerText =
                "Permita a localização no navegador";

            headerLocation.innerText =
                "localização bloqueada";
        },
        {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 0
        }
    );
}

async function getPlaceName(
    lat,
    lon
) {
    try {
        const response =
            await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`,
                {
                    headers: {
                        "Accept-Language": "pt-BR"
                    }
                }
            );

        if (!response.ok) {
            throw new Error(
                "Não foi possível encontrar o endereço"
            );
        }

        const data =
            await response.json();

        const address =
            data.address || {};

        const road =
            address.road ||
            address.pedestrian ||
            address.neighbourhood ||
            "";

        const city =
            address.city ||
            address.town ||
            address.village ||
            address.municipality ||
            address.county ||
            "";

        if (road && city) {
            currentLocation =
                `${road}, ${city}`;
        } else if (city) {
            currentLocation =
                city;
        } else {
            currentLocation =
                "Localização encontrada";
        }

        locationName.innerText =
            currentLocation;

        headerLocation.innerText =
            city || "localização encontrada";

    } catch (error) {
        console.error(error);

        currentLocation =
            "Localização encontrada";

        locationName.innerText =
            currentLocation;

        headerLocation.innerText =
            "localização encontrada";
    }
}

getLocation();