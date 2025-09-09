import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, onValue } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

// Konfigurasi Firebase
const firebaseConfig = {
  apiKey: "AIzaSyD5NVG6e-9t6AUDVzfsLqmumlMHZxztn2s",
  authDomain: "dht22-83877.firebaseapp.com",
  databaseURL: "https://dht22-83877-default-rtdb.firebaseio.com/",
  projectId: "dht22-83877",
  storageBucket: "dht22-83877.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abcdef123456"
};

// Inisialisasi Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// Google Charts loader
google.charts.load('current', {'packages':['gauge','corechart']});
google.charts.setOnLoadCallback(drawGauges);

let suhuGauge, kelembapanGauge;
let suhuChart, kelembapanChart;
let suhuDataChart, kelembapanDataChart;
let lastUpdateMinute = -1; // untuk filter menit

function drawGauges() {
  // Gauge
  let suhuData = google.visualization.arrayToDataTable([['Label', 'Value'], ['Suhu', 0]]);
  let kelembapanData = google.visualization.arrayToDataTable([['Label', 'Value'], ['Kelembapan', 0]]);

  let suhuOptions = { width: 300, height: 300, redFrom: 40, redTo: 60, yellowFrom: 30, yellowTo: 40, minorTicks: 5, max: 60 };
  let kelembapanOptions = { width: 300, height: 300, redFrom: 80, redTo: 100, yellowFrom: 60, yellowTo: 80, minorTicks: 5, max: 100 };

  suhuGauge = new google.visualization.Gauge(document.getElementById('suhu_gauge'));
  kelembapanGauge = new google.visualization.Gauge(document.getElementById('kelembapan_gauge'));

  suhuGauge.draw(suhuData, suhuOptions);
  kelembapanGauge.draw(kelembapanData, kelembapanOptions);

  // Chart line
  suhuDataChart = new google.visualization.DataTable();
  suhuDataChart.addColumn('string', 'Waktu');
  suhuDataChart.addColumn('number', 'Suhu');

  kelembapanDataChart = new google.visualization.DataTable();
  kelembapanDataChart.addColumn('string', 'Waktu');
  kelembapanDataChart.addColumn('number', 'Kelembapan');

  suhuChart = new google.visualization.LineChart(document.getElementById('suhu_chart'));
  kelembapanChart = new google.visualization.LineChart(document.getElementById('kelembapan_chart'));

  let lineOptions = { curveType: 'function', legend: { position: 'bottom' }, vAxis: {minValue: 0}, hAxis: {title: 'Waktu'} };

  // Ambil data realtime dari Firebase
  const dhtRef = ref(db, "DHT");
  onValue(dhtRef, (snapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.val();
      const now = new Date();
      const menitSekarang = now.getMinutes();
      const waktuLabel = now.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});

      // Update gauge selalu realtime
      document.getElementById("suhu").innerText = data.SUHU + " °C";
      document.getElementById("kelembapan").innerText = data.KELEMBAPAN + " %";

      suhuData.setValue(0, 1, data.SUHU);
      kelembapanData.setValue(0, 1, data.KELEMBAPAN);

      suhuGauge.draw(suhuData, suhuOptions);
      kelembapanGauge.draw(kelembapanData, kelembapanOptions);

      // Update grafik hanya tiap 1 menit sekali
      if (menitSekarang !== lastUpdateMinute) {
        suhuDataChart.addRow([waktuLabel, data.SUHU]);
        kelembapanDataChart.addRow([waktuLabel, data.KELEMBAPAN]);

        // Simpan menit terakhir
        lastUpdateMinute = menitSekarang;

        // Batasi max 20 data agar tidak terlalu panjang
        if (suhuDataChart.getNumberOfRows() > 20) {
          suhuDataChart.removeRow(0);
          kelembapanDataChart.removeRow(0);
        }

        suhuChart.draw(suhuDataChart, lineOptions);
        kelembapanChart.draw(kelembapanDataChart, lineOptions);
      }
    }
  });
}
