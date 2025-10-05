<?php
$host = "localhost";
$user = "root";
$pass = "";
$db = "smilespots_db";

$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
  die("Connection failed: " . $conn->connect_error);
}

// array of fast food locations
$locations = [
    ['name' => 'Jollibee Bacolod Cyber Center', 'latitude' => 10.6764, 'longitude' => 122.9575, 'type' => 'Fast Food', 'address' => 'Negros First Cyber Centre, Lacson Street corner Hernaez Street, Barangay 39 (POB.), Bacolod City', 'hours' => 'Open 24 hours'],
    ['name' => 'Jollibee Bacolod 10 North Drive', 'latitude' => 10.6819, 'longitude' => 122.9575, 'type' => 'Fast Food', 'address' => '10 North Drive, Bacolod City', 'hours' => ''],
    ['name' => 'Jollibee Bacolod 2 La Salle', 'latitude' => 10.6789, 'longitude' => 122.9597, 'type' => 'Fast Food', 'address' => 'La Salle Avenue corner B.S. Aquino Drive, Bacolod City', 'hours' => ''],
    ['name' => "McDonald's Bacolod Lacson", 'latitude' => 10.6755, 'longitude' => 122.9570, 'type' => 'Fast Food', 'address' => 'Lacson Street corner 6th Street, Bacolod City', 'hours' => ''],
    ['name' => "McDonald's Bacolod Luzuriaga", 'latitude' => 10.6762, 'longitude' => 122.9503, 'type' => 'Fast Food', 'address' => 'De La Rama Centre, Luzuriaga Street, Bacolod City', 'hours' => ''],
    ['name' => "McDonald's Bacolod Lopues East", 'latitude' => 10.6765, 'longitude' => 122.9509, 'type' => 'Fast Food', 'address' => 'P. Burgos corner Circumferential Road, Lopues East, Bacolod City', 'hours' => ''],
    ['name' => "KFC Bacolod", 'latitude' => 10.6745, 'longitude' => 122.9570, 'type' => 'Fast Food', 'address' => 'SM City Bacolod, Rizal Street, Reclamation Area, Bacolod City', 'hours' => ''],
    ['name' => "Chowking Bacolod Plaza", 'latitude' => 10.6760, 'longitude' => 122.9504, 'type' => 'Fast Food', 'address' => 'Bacolod Plaza, Gatuslao Street, Bacolod City', 'hours' => ''],
    ['name' => "Mang Inasal Bacolod", 'latitude' => 10.6740, 'longitude' => 122.9500, 'type' => 'Fast Food', 'address' => 'JPM Building, Mabini Street, Bacolod City', 'hours' => ''],
    ['name' => "BBQ Quest (near Marketplace)", 'latitude' => 10.6750, 'longitude' => 122.9500, 'type' => 'Fast Food', 'address' => 'Near Marketplace, Bacolod City', 'hours' => ''],
    ['name' => "Super Batchoy House (Villa Angela Cyber Plaza)", 'latitude' => 10.6755, 'longitude' => 122.9502, 'type' => 'Fast Food', 'address' => 'Villa Angela Cyber Plaza, Bacolod City', 'hours' => '']
];

// insert locations
foreach ($locations as $loc) {
    $stmt = $conn->prepare("INSERT INTO markers (name, latitude, longitude, type, address, hours) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("sddsss", $loc['name'], $loc['latitude'], $loc['longitude'], $loc['type'], $loc['address'], $loc['hours']);
    $stmt->execute();
}

echo "Fast food locations inserted successfully.";

$conn->close();
?>
