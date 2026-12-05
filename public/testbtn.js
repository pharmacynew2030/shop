document.addEventListener('DOMContentLoaded', function(){
  var b = document.getElementById('notifBtn');
  if(b){
    b.addEventListener('click', function(){
      if(!('Notification' in window)){ alert('المتصفح لا يدعم الاشعارات'); return; }
      Notification.requestPermission().then(function(p){
        if(p === 'granted'){
          new Notification('تم تفعيل الاشعارات', { body: 'هتوصلك اشعارات الطلبات الجديدة' });
        } else {
          alert('لم يتم السماح بالاشعارات');
        }
      });
    });
  }
});
