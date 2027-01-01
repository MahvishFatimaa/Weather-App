// The weather service's search only knows cities, and misses many Indian names.
// This list lets people search by state ("Kerala") or older name ("Bangalore").
// Each city: name, latitude, longitude, other names. Coordinates from Open-Meteo.
const INDIA = {
    "Andhra Pradesh": [
        ["Visakhapatnam", 17.68, 83.2, "Vizag"],
        ["Vijayawada", 16.51, 80.65],
        ["Tirupati", 13.64, 79.42],
        ["Amaravati", 16.51, 80.52],
        ["Guntur", 16.3, 80.46]
    ],
    "Arunachal Pradesh": [
        ["Itanagar", 27.09, 93.61],
        ["Tawang", 27.57, 91.8],
        ["Ziro", 27.59, 93.84]
    ],
    "Assam": [
        ["Guwahati", 26.18, 91.75, "Gauhati"],
        ["Dibrugarh", 27.48, 94.91],
        ["Silchar", 24.83, 92.8],
        ["Jorhat", 26.76, 94.2]
    ],
    "Bihar": [
        ["Patna", 25.59, 85.14],
        ["Gaya", 24.8, 85.0],
        ["Bhagalpur", 25.24, 86.97],
        ["Muzaffarpur", 26.12, 85.39]
    ],
    "Chhattisgarh": [
        ["Raipur", 21.23, 81.63],
        ["Bilaspur", 22.08, 82.16],
        ["Jagdalpur", 19.08, 82.02]
    ],
    "Goa": [
        ["Panaji", 15.5, 73.83, "Panjim"],
        ["Margao", 15.28, 73.96, "Madgaon"],
        ["Mapusa", 15.59, 73.81],
        ["Calangute", 15.54, 73.76]
    ],
    "Gujarat": [
        ["Ahmedabad", 23.03, 72.59],
        ["Surat", 21.2, 72.83],
        ["Vadodara", 22.3, 73.21, "Baroda"],
        ["Rajkot", 22.29, 70.79],
        ["Bhuj", 23.25, 69.67, "Kutch"]
    ],
    "Haryana": [
        ["Gurugram", 28.46, 77.03, "Gurgaon"],
        ["Faridabad", 28.41, 77.31],
        ["Panipat", 29.39, 76.97],
        ["Ambala", 30.36, 76.8]
    ],
    "Himachal Pradesh": [
        ["Shimla", 31.1, 77.17, "Simla"],
        ["Manali", 32.26, 77.17],
        ["Dharamsala", 32.22, 76.32, "Dharamshala"],
        ["Kullu", 31.96, 77.11]
    ],
    "Jharkhand": [
        ["Ranchi", 23.34, 85.31],
        ["Jamshedpur", 22.8, 86.19],
        ["Dhanbad", 23.8, 86.43],
        ["Deoghar", 24.49, 86.7]
    ],
    "Karnataka": [
        ["Bengaluru", 12.97, 77.59, "Bangalore"],
        ["Mysuru", 12.3, 76.64, "Mysore"],
        ["Mangaluru", 12.92, 74.86, "Mangalore"],
        ["Hubballi", 15.35, 75.13, "Hubli"],
        ["Madikeri", 12.43, 75.74, "Coorg"],
        ["Belagavi", 15.85, 74.5, "Belgaum"],
        ["Udupi", 13.33, 74.75],
        ["Hampi", 15.34, 76.46]
    ],
    "Kerala": [
        ["Kochi", 9.94, 76.26, "Cochin"],
        ["Thiruvananthapuram", 8.49, 76.95, "Trivandrum"],
        ["Kozhikode", 11.25, 75.78, "Calicut"],
        ["Munnar", 10.09, 77.06],
        ["Kalpetta", 11.61, 76.08, "Wayanad"],
        ["Thrissur", 10.52, 76.22, "Trichur"],
        ["Alappuzha", 9.49, 76.33, "Alleppey"],
        ["Kollam", 8.88, 76.58, "Quilon"]
    ],
    "Madhya Pradesh": [
        ["Bhopal", 23.25, 77.4],
        ["Indore", 22.72, 75.83],
        ["Gwalior", 26.23, 78.17],
        ["Jabalpur", 23.17, 79.95],
        ["Ujjain", 23.18, 75.78]
    ],
    "Maharashtra": [
        ["Mumbai", 19.07, 72.88, "Bombay"],
        ["Pune", 18.52, 73.86, "Poona"],
        ["Nagpur", 21.15, 79.08],
        ["Nashik", 20.0, 73.79, "Nasik"],
        ["Aurangabad", 19.88, 75.34]
    ],
    "Manipur": [
        ["Imphal", 24.81, 93.94],
        ["Churachandpur", 24.33, 93.67]
    ],
    "Meghalaya": [
        ["Shillong", 25.57, 91.88],
        ["Cherrapunji", 25.3, 91.7, "Sohra"],
        ["Tura", 25.51, 90.2]
    ],
    "Mizoram": [
        ["Aizawl", 23.73, 92.72],
        ["Lunglei", 22.89, 92.74]
    ],
    "Nagaland": [
        ["Kohima", 25.67, 94.11],
        ["Dimapur", 25.91, 93.72]
    ],
    "Odisha": [
        ["Bhubaneswar", 20.27, 85.83, "Orissa"],
        ["Puri", 19.8, 85.82],
        ["Cuttack", 20.46, 85.88],
        ["Rourkela", 22.22, 84.86]
    ],
    "Punjab": [
        ["Ludhiana", 30.91, 75.85],
        ["Amritsar", 31.62, 74.88],
        ["Jalandhar", 31.33, 75.58],
        ["Patiala", 30.34, 76.39]
    ],
    "Rajasthan": [
        ["Jaipur", 26.92, 75.79],
        ["Udaipur", 24.59, 73.71],
        ["Jodhpur", 26.27, 73.01],
        ["Jaisalmer", 26.92, 70.9],
        ["Kota", 25.18, 75.84]
    ],
    "Sikkim": [
        ["Gangtok", 27.33, 88.61],
        ["Pelling", 27.3, 88.23],
        ["Namchi", 27.16, 88.36]
    ],
    "Tamil Nadu": [
        ["Chennai", 13.09, 80.28, "Madras"],
        ["Coimbatore", 11.01, 76.97],
        ["Madurai", 9.92, 78.12],
        ["Tiruchirappalli", 10.82, 78.7, "Trichy"],
        ["Ooty", 11.41, 76.7, "Udhagamandalam"]
    ],
    "Telangana": [
        ["Hyderabad", 17.38, 78.46],
        ["Warangal", 18.0, 79.58],
        ["Nizamabad", 18.67, 78.1]
    ],
    "Tripura": [
        ["Agartala", 23.84, 91.28],
        ["Udaipur", 23.53, 91.48]
    ],
    "Uttar Pradesh": [
        ["Lucknow", 26.84, 80.92],
        ["Varanasi", 25.32, 83.01, "Banaras"],
        ["Kanpur", 26.47, 80.35],
        ["Agra", 27.18, 78.02],
        ["Prayagraj", 25.44, 81.84, "Allahabad"],
        ["Noida", 28.58, 77.33],
        ["Ayodhya", 26.8, 82.2]
    ],
    "Uttarakhand": [
        ["Dehradun", 30.32, 78.03],
        ["Rishikesh", 30.11, 78.29],
        ["Nainital", 29.4, 79.45],
        ["Haridwar", 29.95, 78.16],
        ["Mussoorie", 30.45, 78.07]
    ],
    "West Bengal": [
        ["Kolkata", 22.56, 88.36, "Calcutta"],
        ["Darjeeling", 27.03, 88.27],
        ["Siliguri", 26.71, 88.43],
        ["Asansol", 23.68, 86.98]
    ],
    "Delhi": [
        ["New Delhi", 28.62, 77.21]
    ],
    "Jammu and Kashmir": [
        ["Srinagar", 34.09, 74.81],
        ["Jammu", 32.74, 74.86],
        ["Gulmarg", 34.05, 74.38],
        ["Pahalgam", 34.02, 75.32]
    ],
    "Ladakh": [
        ["Leh", 34.17, 77.58],
        ["Kargil", 34.56, 76.13]
    ],
    "Chandigarh": [
        ["Chandigarh", 30.74, 76.79]
    ],
    "Puducherry": [
        ["Puducherry", 11.93, 79.83, "Pondicherry"]
    ],
    "Andaman and Nicobar Islands": [
        ["Port Blair", 11.67, 92.75]
    ],
    "Lakshadweep": [
        ["Kavaratti", 10.57, 72.64]
    ],
    "Dadra and Nagar Haveli and Daman and Diu": [
        ["Daman", 20.41, 72.83],
        ["Diu", 20.71, 70.98],
        ["Silvassa", 20.27, 73.0]
    ]
};

const plain = text => text.normalize("NFD").replace(/[^a-z ]/gi, "").trim().toLowerCase();
// Consonants only, so "karanataka" still matches "Karnataka"
const skeleton = text => plain(text).replace(/[aeiou ]/g, "").replace(/(.)\1+/g, "$1");

function searchIndia(text, { loose = false } = {}) {
    const wanted = loose ? skeleton(text) : plain(text);
    if (wanted.length < (loose ? 3 : 2)) return [];
    const matches = loose
        ? name => skeleton(name) === wanted
        : name => plain(name).startsWith(wanted);
    const byState = [], byCity = [];
    for (const [state, cities] of Object.entries(INDIA)) {
        for (const [name, lat, lon, ...others] of cities) {
            const city = { name, region: `${state}, India`, lat, lon };
            if ([name, ...others].some(matches)) byCity.push(city);
            else if (matches(state)) byState.push(city);
        }
    }
    return [...byCity, ...byState];
}
