<?php @session_start(); ?>
<?php
require_once('inc/data.inc');
require_once('inc/authorize.inc');
session_write_close();
require_once('inc/banner.inc');
require_once('inc/schema_version.inc');
require_once('inc/photo-config.inc');
require_once('inc/classes.inc');
require_once('inc/partitions.inc');

require_permission(CHECK_IN_RACERS_PERMISSION);
?><!DOCTYPE html>
<html>
<head>
<meta http-equiv="Content-Type" content="text/html; charset=UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>Quick Check-In</title>
<?php require('inc/stylesheet.inc'); ?>
<link rel="stylesheet" type="text/css" href="css/mobile.css"/>
<link rel="stylesheet" type="text/css" href="css/checkin-quick.css"/>
<script type="text/javascript" src="js/jquery.js"></script>
<script type="text/javascript" src="js/jquery-ui.min.js"></script>
<script type="text/javascript" src="js/ajax-setup.js"></script>
<script type="text/javascript" src="js/mobile.js"></script>
<script type="text/javascript" src="js/dashboard-ajax.js"></script>
<script type="text/javascript" src="js/checkin-quick.js"></script>
</head>
<body>
<?php make_banner('Quick Check-In', 'checkin.php'); ?>

<div id="search-section">
  <div id="search-wrapper">
    <input type="text" id="search-input" placeholder="Search by name or car number..." autofocus/>
    <span id="search-clear" class="hidden">&times;</span>
  </div>
  <div id="search-results-count"></div>
</div>

<div id="no-results" class="hidden">
  <p>No racers found matching your search.</p>
</div>

<div id="racer-card" class="hidden">
  <div id="racer-nav">
    <button id="prev-racer" class="nav-button" title="Previous racer">&lsaquo;</button>
    <span id="racer-position">1 of 1</span>
    <button id="next-racer" class="nav-button" title="Next racer">&rsaquo;</button>
  </div>

  <div id="racer-info">
    <div id="racer-name"></div>
    <div id="racer-details"></div>
  </div>

  <div id="missing-info" class="hidden">
    <div id="missing-info-title">Missing Information</div>
    <ul id="missing-info-list"></ul>
  </div>

  <div id="action-buttons">
    <div id="photo-actions">
      <button id="btn-racer-photo" class="action-button photo-button">
        <img src="img/photo-headshot.png" class="action-icon"/>
        <span class="action-label">Racer Photo</span>
        <span class="action-status" id="racer-photo-status"></span>
      </button>
      <button id="btn-car-photo" class="action-button photo-button">
        <img src="img/photo-car.png" class="action-icon"/>
        <span class="action-label">Car Photo</span>
        <span class="action-status" id="car-photo-status"></span>
      </button>
    </div>
    <button id="btn-pass-inspection" class="action-button pass-button">
      <span class="action-label" id="pass-label">Pass Inspection</span>
      <span class="action-status" id="pass-status"></span>
    </button>
  </div>
</div>

<div id="prompt-section">
  <p>Type a name or car number above to find a racer.</p>
</div>

<?php require_once('inc/ajax-pending.inc'); ?>

<!-- Hidden file inputs for photo uploads -->
<input type="file" id="racer-photo-input" accept="image/*" class="hidden"/>
<input type="file" id="car-photo-input" accept="image/*" class="hidden"/>

</body>
</html>
