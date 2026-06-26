const dots = document.querySelectorAll('.banner-dots .dot');
const track = document.querySelector('.carousel-track');


// Sidebar Activate
document.addEventListener('DOMContentLoaded', () => {
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.querySelector('aside');

    // Toggle Sidebar when hamburger is clicked
    menuToggle.addEventListener('click', (e) => {
        sidebar.classList.toggle('open');
        e.stopPropagation(); // Prevents immediate closing from the document listener below
    });

    // Close Sidebar if user clicks anywhere outside of it
    document.addEventListener('click', (e) => {
        if (sidebar.classList.contains('open') && !sidebar.contains(e.target)) {
            sidebar.classList.remove('open');
        }
    });

    dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
        // Remove active markers from all dots
        document.querySelector('.banner-dots .dot.active').classList.remove('active');
        // Add indicator back onto the clicked element
        dot.classList.add('active');
        
        // Shift track horizontally based on selected node slide position
        track.style.transform = `translateX(-${index * 50}%)`;
    });
});

});

