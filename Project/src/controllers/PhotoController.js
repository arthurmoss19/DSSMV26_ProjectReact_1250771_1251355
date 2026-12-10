import PhotoRepository from '../repository/PhotoRepository';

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
}
