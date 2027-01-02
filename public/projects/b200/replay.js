/* global document */
const video = document.querySelector('video');
const minuteBtn = document.querySelector('#minute');
if (video && minuteBtn) {
  minuteBtn.addEventListener('click', () => {
    if (video.readyState) {
      video.currentTime = 60;
    } else {
      video.addEventListener('loadedmetadata', () => {
        video.currentTime = 60;
      }, { once: true });
    }
  });
}
