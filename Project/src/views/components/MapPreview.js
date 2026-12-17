import React, {Component} from 'react';
import {
  Image,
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

export default class MapPreview extends Component {
  constructor(props) {
    super(props);
    this.state = {width: 0, height: 0};
  }

  onLayout = (event) => {
    const {width, height} = event.nativeEvent.layout;
    this.setState({width, height});
  };

  bestZoom(places) {
    if (!places || places.length === 0) {
      return 12;
    }
    const {width, height} = this.state;
    if (!width || !height) {
      return 12;
    }
    for (let zoom = 16; zoom >= 2; zoom -= 1) {
      const xs = places.map((place) => lonToTileX(place.longitude, zoom));
      const ys = places.map((place) => latToTileY(place.latitude, zoom));
      const spanX = (Math.max(...xs) - Math.min(...xs)) * TILE_SIZE;
      const spanY = (Math.max(...ys) - Math.min(...ys)) * TILE_SIZE;
      if (spanX < width * 0.6 && spanY < height * 0.6) {
        return zoom;
      }
    }
    return 2;
  }

  render() {
    const {places, onPressPlace} = this.props;
    const {width, height} = this.state;
    const list = places || [];

    const zoom = this.bestZoom(list);
    const xs = list.map((place) => lonToTileX(place.longitude, zoom));
    const ys = list.map((place) => latToTileY(place.latitude, zoom));

    const centerX = xs.length
      ? (Math.max(...xs) + Math.min(...xs)) / 2
      : 0;
    const centerY = ys.length
      ? (Math.max(...ys) + Math.min(...ys)) / 2
      : 0;

    const tiles = [];
    if (width > 0) {
      const firstX = Math.floor(centerX - width / 2 / TILE_SIZE);
      const lastX = Math.floor(centerX + width / 2 / TILE_SIZE);
      const firstY = Math.floor(centerY - height / 2 / TILE_SIZE);
      const lastY = Math.floor(centerY + height / 2 / TILE_SIZE);
      const max = Math.pow(2, zoom);

      for (let x = firstX; x <= lastX; x += 1) {
        for (let y = firstY; y <= lastY; y += 1) {
          if (y < 0 || y >= max) {
            continue;
          }
          const wrappedX = ((x % max) + max) % max;
          tiles.push({
            key: x + '-' + y,
            uri: TILE_URL + '/' + zoom + '/' + wrappedX + '/' + y + '.png',
            left: (x - centerX) * TILE_SIZE + width / 2,
            top: (y - centerY) * TILE_SIZE + height / 2,
          });
        }
      }
    }

    return (
      <View style={styles.container} onLayout={this.onLayout}>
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
