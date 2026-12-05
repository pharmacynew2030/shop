document.addEventListener('DOMContentLoaded', function(){
  var b = document.getElementById('redBtn');
  if(b){
    b.addEventListener('click', function(){ alert('test2'); });
  }
});
