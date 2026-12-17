import PhotoRepository from '../repository/PhotoRepository';

const REMOTE_HEADERS = {'User-Agent': 'TripTrail/1.0 (student project)'};

export default class PhotoController {
  constructor() {
    this.photos = new PhotoRepository();
  }

  getPhotos(placeId, callback) {
    this.photos.getPhotos(placeId, callback);
  }

  upload(file, placeId, caption, callback) {
    this.photos.upload(file, placeId, caption, callback);
  }

  delete(photoId, callback) {
    this.photos.delete(photoId, callback);
  }

  static mediaUrl(photo) {
    return PhotoRepository.mediaUrl(photo);
  }

  static imageSource(uri) {
    if (!uri) {
      return {uri: ''};
    }
    if (uri.indexOf('http://') === 0 || uri.indexOf('https://') === 0) {
      return {uri: uri, headers: REMOTE_HEADERS};
    }
    return {uri: uri};
  }
}
