// Quick Check-In page: search for racers one at a time, check them in, upload photos.

var g_all_racers = [];
var g_filtered_racers = [];
var g_current_index = 0;

$(function() {
  load_racers();

  $("#search-input").on("input", on_search_input);
  $("#search-clear").on("click", clear_search);
  $("#prev-racer").on("click", function() { navigate(-1); });
  $("#next-racer").on("click", function() { navigate(1); });
  $("#btn-pass-inspection").on("click", on_pass_click);
  $("#btn-racer-photo").on("click", function() { $("#racer-photo-input").click(); });
  $("#btn-car-photo").on("click", function() { $("#car-photo-input").click(); });
  $("#racer-photo-input").on("change", function() { upload_photo('head', this); });
  $("#car-photo-input").on("change", function() { upload_photo('car', this); });

  $(document).on("keydown", function(e) {
    if ($("#racer-card").is(":visible")) {
      if (e.key === "ArrowLeft") { navigate(-1); e.preventDefault(); }
      if (e.key === "ArrowRight") { navigate(1); e.preventDefault(); }
    }
  });
});

function load_racers() {
  $.ajax(g_action_url, {
    type: 'GET',
    data: { query: 'racer.list', order: 'name' },
    success: function(data) {
      if (data.hasOwnProperty('racers')) {
        g_all_racers = data.racers;
      }
    }
  });
}

function on_search_input() {
  var query = $("#search-input").val().trim().toLowerCase();

  if (query.length === 0) {
    clear_search();
    return;
  }

  $("#search-clear").removeClass("hidden");

  g_filtered_racers = g_all_racers.filter(function(r) {
    var full_name = (r.firstname + " " + r.lastname).toLowerCase();
    var reverse_name = (r.lastname + " " + r.firstname).toLowerCase();
    var car = String(r.carnumber);
    return full_name.indexOf(query) !== -1 ||
           reverse_name.indexOf(query) !== -1 ||
           car.indexOf(query) !== -1;
  });

  if (g_filtered_racers.length === 0) {
    $("#search-results-count").text("No results");
    $("#racer-card").addClass("hidden");
    $("#prompt-section").addClass("hidden");
    $("#no-results").removeClass("hidden");
    return;
  }

  $("#search-results-count").text(g_filtered_racers.length +
    (g_filtered_racers.length === 1 ? " racer found" : " racers found"));
  $("#no-results").addClass("hidden");
  $("#prompt-section").addClass("hidden");

  g_current_index = 0;
  show_racer();
}

function clear_search() {
  $("#search-input").val("").focus();
  $("#search-clear").addClass("hidden");
  $("#search-results-count").text("");
  $("#racer-card").addClass("hidden");
  $("#no-results").addClass("hidden");
  $("#prompt-section").removeClass("hidden");
  g_filtered_racers = [];
  g_current_index = 0;
}

function navigate(delta) {
  var new_index = g_current_index + delta;
  if (new_index >= 0 && new_index < g_filtered_racers.length) {
    g_current_index = new_index;
    show_racer();
  }
}

function show_racer() {
  if (g_filtered_racers.length === 0) return;

  var racer = g_filtered_racers[g_current_index];
  $("#racer-card").removeClass("hidden");

  // Navigation
  $("#racer-position").text((g_current_index + 1) + " of " + g_filtered_racers.length);
  $("#prev-racer").prop("disabled", g_current_index === 0);
  $("#next-racer").prop("disabled", g_current_index === g_filtered_racers.length - 1);

  // Racer info
  $("#racer-name").text(racer.firstname + " " + racer.lastname);

  var details = [];
  if (racer.carnumber) {
    details.push('<span class="detail-label">Car #:</span> ' + escape_html(String(racer.carnumber)));
  }
  if (racer.carname) {
    details.push('<span class="detail-label">Car Name:</span> ' + escape_html(racer.carname));
  }
  if (racer.partition) {
    details.push('<span class="detail-label">Group:</span> ' + escape_html(racer.partition));
  }
  if (racer['class']) {
    details.push('<span class="detail-label">Class:</span> ' + escape_html(racer['class']));
  }
  if (racer.rank) {
    details.push('<span class="detail-label">Rank:</span> ' + escape_html(racer.rank));
  }
  $("#racer-details").html(details.join("&nbsp;&nbsp;|&nbsp;&nbsp;"));

  // Missing info
  var missing = [];
  if (!racer.carnumber) missing.push("No car number assigned");
  if (!has_real_photo(racer.headshot, 'head')) missing.push("No racer photo");
  if (!has_real_photo(racer.car_photo, 'car')) missing.push("No car photo");
  if (!racer.passed) missing.push("Has not passed inspection");

  if (missing.length > 0) {
    $("#missing-info").removeClass("hidden");
    var list = $("#missing-info-list").empty();
    for (var i = 0; i < missing.length; i++) {
      $("<li>").text(missing[i]).appendTo(list);
    }
  } else {
    $("#missing-info").addClass("hidden");
  }

  // Photo buttons
  update_photo_button("#btn-racer-photo", "#racer-photo-status",
                      racer.headshot, 'head');
  update_photo_button("#btn-car-photo", "#car-photo-status",
                      racer.car_photo, 'car');

  // Pass inspection button
  update_pass_button(racer.passed);
}

function has_real_photo(url, repo) {
  if (!url) return false;
  // The placeholder images indicate no photo uploaded
  if (repo === 'head' && url.indexOf('photo-headshot.png') !== -1) return false;
  if (repo === 'car' && url.indexOf('photo-car.png') !== -1) return false;
  return true;
}

function update_photo_button(btn_selector, status_selector, url, repo) {
  var btn = $(btn_selector);
  var has = has_real_photo(url, repo);

  btn.removeClass("has-photo no-photo");

  // Replace the icon with the actual photo thumbnail if available
  var icon = btn.find(".action-icon, .preview-thumb");
  if (has) {
    btn.addClass("has-photo");
    $(status_selector).text("Uploaded");
    if (icon.length) {
      icon.attr("src", url).removeClass("action-icon").addClass("preview-thumb");
    }
  } else {
    btn.addClass("no-photo");
    $(status_selector).text("Missing");
    var placeholder = repo === 'head' ? 'img/photo-headshot.png' : 'img/photo-car.png';
    if (icon.length) {
      icon.attr("src", placeholder).removeClass("preview-thumb").addClass("action-icon");
    }
  }
}

function update_pass_button(passed) {
  var btn = $("#btn-pass-inspection");
  if (passed) {
    btn.addClass("is-passed");
    $("#pass-label").text("Passed Inspection");
    $("#pass-status").text("Click to undo");
  } else {
    btn.removeClass("is-passed");
    $("#pass-label").text("Pass Inspection");
    $("#pass-status").text("Click to check in");
  }
}

function on_pass_click() {
  if (g_filtered_racers.length === 0) return;

  var racer = g_filtered_racers[g_current_index];
  var new_value = racer.passed ? 0 : 1;

  if (racer.passed && !confirm("Are you sure you want to undo check-in for " +
                                racer.firstname + " " + racer.lastname + "?")) {
    return;
  }

  $.ajax(g_action_url, {
    type: 'POST',
    data: {
      action: 'racer.pass',
      racer: racer.racerid,
      value: new_value
    },
    success: function(data) {
      if (data.outcome && data.outcome.summary === 'success') {
        racer.passed = new_value ? true : false;
        // Update in the master list too
        for (var i = 0; i < g_all_racers.length; i++) {
          if (g_all_racers[i].racerid === racer.racerid) {
            g_all_racers[i].passed = racer.passed;
            break;
          }
        }
        show_racer();
      }
    }
  });
}

function upload_photo(repo, input) {
  if (!input.files || !input.files[0]) return;
  if (g_filtered_racers.length === 0) return;

  var racer = g_filtered_racers[g_current_index];
  var file = input.files[0];

  var form_data = new FormData();
  form_data.append('action', 'photo.upload');
  form_data.append('racerid', racer.racerid);
  form_data.append('repo', repo);
  form_data.append('photo', file, file.name);
  if (repo === 'head') {
    form_data.append('autocrop', '1');
  }

  $.ajax(g_action_url + '?query=photo.upload', {
    type: 'POST',
    data: form_data,
    contentType: false,
    processData: false,
    success: function(data) {
      if (data.hasOwnProperty('photo-url')) {
        var url = data['photo-url'];
        if (repo === 'head') {
          racer.headshot = url;
          for (var i = 0; i < g_all_racers.length; i++) {
            if (g_all_racers[i].racerid === racer.racerid) {
              g_all_racers[i].headshot = url;
              break;
            }
          }
        } else {
          racer.car_photo = url;
          for (var i = 0; i < g_all_racers.length; i++) {
            if (g_all_racers[i].racerid === racer.racerid) {
              g_all_racers[i].car_photo = url;
              break;
            }
          }
        }
        show_racer();
      }
    }
  });

  // Reset the file input so re-selecting the same file triggers change
  input.value = '';
}

function escape_html(str) {
  var div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}
