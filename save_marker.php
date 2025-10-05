<?php
$host = "localhost";
$user = "root";
$pass = "";
$db = "smilespots_db";

$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
  die("Connection failed: " . $conn->connect_error);
}

if (isset($_POST['lat']) && isset($_POST['lng'])) {
  $lat = $_POST['lat'];
  $lng = $_POST['lng'];

  $sql = "INSERT INTO markers (lat, lng) VALUES ('$lat', '$lng')";
  if ($conn->query($sql) === TRUE) {
    echo "Marker saved successfully!";
  } else {
    echo "Error: " . $conn->error;
  }
}

$conn->close();
?>
