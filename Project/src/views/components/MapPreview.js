import React, {Component} from 'react';
import {
  Image,
  PanResponder,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {Colors, FontSize, Radius} from '../../util/Theme';
import Strings from '../../util/Strings';

const TILE_SIZE = 256;
const TILE_URL = 'https://tile.openstreetmap.org';
const TILE_HEADERS = {'User-Agent': 'TripTrail/1.0 (student project)'};
const MIN_ZOOM = 2;
const MAX_ZOOM = 19;

function lonToTileX(lon, zoom) {
  return ((lon + 180) / 360) * Math.pow(2, zoom);
}

function latToTileY(lat, zoom) {
  const rad = (lat * Math.PI) / 180;
  return (
    ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) *
    Math.pow(2, zoom)
  );
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export default class MapPreview extends Component {
  constructor(props) {
    super(props);
    this.state = {width: 0, height: 0, view: null};
    this.panStart = null;
    this.panResponder = PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (event, gesture) =>
        Math.abs(gesture.dx) > 4 || Math.abs(gesture.dy) > 4,
      onPanResponderGrant: (event, gesture) => {
        this.panStart = {
          view: this.currentView(),
          dx: gesture.dx,
          dy: gesture.dy,
        };
      },
      onPanResponderMove: (event, gesture) => {
        const start = this.panStart;
        if (!start) {
          return;
        }
        const {width, height} = this.state;
        const scale = TILE_SIZE * Math.pow(2, start.view.zoom);
        const u = start.view.u - (gesture.dx - start.dx) / scale;
        const v = start.view.v - (gesture.dy - start.dy) / scale;
        this.setState({
          view: this.clampView({zoom: start.view.zoom, u, v}, width, height),
        });
      },
      onPanResponderRelease: () => {
        this.panStart = null;
      },
      onPanResponderTerminate: () => {
        this.panStart = null;
      },
    });
  }

  componentDidUpdate(prevProps) {
    if (
      this.state.view &&
      this.placesKey(prevProps.places) !== this.placesKey(this.props.places)
    ) {
      this.setState({view: null});
    }
  }

  placesKey(places) {
    return (places || [])
      .map((place) => place.id + ':' + place.latitude + ',' + place.longitude)
      .join('|');
  }

  onLayout = (event) => {
    const {width, height} = event.nativeEvent.layout;
    this.setState({width, height});
  };

  bestZoom(places, width, height) {
    if (!places || places.length === 0 || !width || !height) {
      return 12;
    }
    for (let zoom = 16; zoom >= MIN_ZOOM; zoom -= 1) {
      const xs = places.map((place) => lonToTileX(place.longitude, zoom));
      const ys = places.map((place) => latToTileY(place.latitude, zoom));
      const spanX = (Math.max(...xs) - Math.min(...xs)) * TILE_SIZE;
      const spanY = (Math.max(...ys) - Math.min(...ys)) * TILE_SIZE;
      if (spanX < width * 0.6 && spanY < height * 0.6) {
        return zoom;
      }
    }
    return MIN_ZOOM;
  }

  computeAutoView(places, width, height) {
    const list = places || [];
    const zoom = this.bestZoom(list, width, height);
    if (list.length === 0 || !width || !height) {
      return {zoom, u: 0.5, v: 0.5};
    }
    const xs = list.map((place) => lonToTileX(place.longitude, zoom));
    const ys = list.map((place) => latToTileY(place.latitude, zoom));
    const centerX = (Math.max(...xs) + Math.min(...xs)) / 2;
    const centerY = (Math.max(...ys) + Math.min(...ys)) / 2;
    const max = Math.pow(2, zoom);
    return {zoom, u: centerX / max, v: centerY / max};
  }

  clampView(view, width, height) {
    const max = Math.pow(2, view.zoom);
    const halfH = height / 2 / TILE_SIZE;
    const u = ((view.u % 1) + 1) % 1;
    const centerY = view.v * max;
    const v = max <= halfH * 2 ? 0.5 : clamp(centerY, halfH, max - halfH) / max;
    return {zoom: view.zoom, u, v};
  }

  currentView() {
    const list = this.props.places || [];
    const {width, height} = this.state;
    return this.state.view || this.computeAutoView(list, width, height);
  }

  changeZoom = (delta) => {
    const current = this.currentView();
    const zoom = clamp(current.zoom + delta, MIN_ZOOM, MAX_ZOOM);
    if (zoom === current.zoom) {
      return;
    }
    const {width, height} = this.state;
    this.setState({
      view: this.clampView(
        {zoom, u: current.u, v: current.v},
        width,
        height,
      ),
    });
  };

  render() {
    const {places, onPressPlace} = this.props;
    const {width, height} = this.state;
    const list = places || [];
    const view = this.currentView();
    const zoom = view.zoom;
    const max = Math.pow(2, zoom);
    const centerX = view.u * max;
    const centerY = view.v * max;

    const xs = list.map((place) => lonToTileX(place.longitude, zoom));
    const ys = list.map((place) => latToTileY(place.latitude, zoom));

    const tiles = [];
    if (width > 0) {
      const firstX = Math.floor(centerX - width / 2 / TILE_SIZE);
      const lastX = Math.floor(centerX + width / 2 / TILE_SIZE);
      const firstY = Math.floor(centerY - height / 2 / TILE_SIZE);
      const lastY = Math.floor(centerY + height / 2 / TILE_SIZE);

      for (let x = firstX; x <= lastX; x += 1) {
        for (let y = firstY; y <= lastY; y += 1) {
          if (y < 0 || y >= max) {
            continue;
          }
          const wrappedX = ((x % max) + max) % max;
          tiles.push({
            key: zoom + '-' + x + '-' + y,
            uri: TILE_URL + '/' + zoom + '/' + wrappedX + '/' + y + '.png',
            left: (x - centerX) * TILE_SIZE + width / 2,
            top: (y - centerY) * TILE_SIZE + height / 2,
          });
        }
      }
    }

    return (
      <View
        style={styles.container}
        onLayout={this.onLayout}
        {...this.panResponder.panHandlers}>
        {tiles.map((tile) => (
          <Image
            key={tile.key}
            source={{uri: tile.uri, headers: TILE_HEADERS}}
            style={[styles.tile, {left: tile.left, top: tile.top}]}
            fadeDuration={0}
          />
        ))}

        {width > 0
          ? list.map((place, index) => {
              const left =
                (xs[index] - centerX) * TILE_SIZE + width / 2 - 16;
              const top = (ys[index] - centerY) * TILE_SIZE + height / 2 - 32;
              return (
                <TouchableOpacity
                  key={place.id || String(index)}
                  style={[styles.marker, {left, top}]}
                  onPress={() => onPressPlace(place)}
                  accessibilityRole="button"
                  accessibilityLabel={place.name}>
                  <View style={styles.markerPin}>
                    <View style={styles.markerDot} />
                  </View>
                  <Text numberOfLines={1} style={styles.markerLabel}>
                    {place.name}
                  </Text>
                </TouchableOpacity>
              );
            })
          : null}

        <View style={styles.zoomControls}>
          <TouchableOpacity
            style={[
              styles.zoomButton,
              zoom >= MAX_ZOOM && styles.zoomButtonDisabled,
            ]}
            onPress={() => this.changeZoom(1)}
            disabled={zoom >= MAX_ZOOM}
            accessibilityRole="button"
            accessibilityLabel={Strings.mapZoomIn}>
            <Text style={styles.zoomButtonText}>+</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.zoomButton,
              zoom <= MIN_ZOOM && styles.zoomButtonDisabled,
            ]}
            onPress={() => this.changeZoom(-1)}
            disabled={zoom <= MIN_ZOOM}
            accessibilityRole="button"
            accessibilityLabel={Strings.mapZoomOut}>
            <Text style={styles.zoomButtonText}>−</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.attribution}>
          <Text style={styles.attributionText}>{Strings.mapAttribution}</Text>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
    borderRadius: Radius.md,
    backgroundColor: '#DDE6EE',
  },
  tile: {
    position: 'absolute',
    width: TILE_SIZE,
    height: TILE_SIZE,
  },
  marker: {
    position: 'absolute',
    alignItems: 'center',
    maxWidth: 120,
  },
  markerPin: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.primary,
    borderWidth: 3,
    borderColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.white,
  },
  markerLabel: {
    marginTop: 2,
    fontSize: FontSize.caption,
    color: Colors.text,
    backgroundColor: 'rgba(255,255,255,0.85)',
    paddingHorizontal: 4,
    borderRadius: 4,
  },
  zoomControls: {
    position: 'absolute',
    left: 8,
    bottom: 8,
  },
  zoomButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    marginTop: 8,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  zoomButtonDisabled: {
    opacity: 0.4,
  },
  zoomButtonText: {
    fontSize: 22,
    lineHeight: 24,
    fontWeight: '600',
    color: Colors.primary,
  },
  attribution: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    backgroundColor: 'rgba(255,255,255,0.75)',
    paddingHorizontal: 4,
    borderRadius: 3,
  },
  attributionText: {
    fontSize: 9,
    color: Colors.textLight,
  },
});
