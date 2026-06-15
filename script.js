 // Global variables
        let selectedService = null;
        let selectedServicePrice = 0;
        let selectedBarber = null;
        let selectedDate = null;
        let selectedTime = null;
        let currentStep = 1;
        let currentImageIndex = 0;
        let isDarkMode = false;
        let currentLanguage = 'en';
        let appointments = [];
        let loyaltyPoints = 1250;
        let cart = [];
        let membershipPlan = null;
        let membershipDiscount = 0;
        let waitlist = [];
        let rating = 0;
        let html5QrCode = null;

        // Gallery images
        const galleryImages = [
            'https://picsum.photos/seed/haircut1/800/600',
            'https://picsum.photos/seed/beard1/800/600',
            'https://picsum.photos/seed/style1/800/600',
            'https://picsum.photos/seed/color1/800/600',
            'https://picsum.photos/seed/haircut2/800/600',
            'https://picsum.photos/seed/beard2/800/600',
            'https://picsum.photos/seed/style2/800/600',
            'https://picsum.photos/seed/color2/800/600'
        ];

        // Initialize map
        function initMap() {
            const map = L.map('map').setView([19.0760, 72.8777], 15);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors'
            }).addTo(map);
            
            L.marker([19.0760, 72.8777]).addTo(map)
                .bindPopup('StyleCut Pro Enterprise Barber Shop<br>123 Style Street, Mumbai')
                .openPopup();
        }

        // Initialize charts
        function initCharts() {
            // Revenue Chart
            const revenueCtx = document.getElementById('revenueChart').getContext('2d');
            new Chart(revenueCtx, {
                type: 'line',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                    datasets: [{
                        label: 'Revenue',
                        data: [65000, 72000, 68000, 85000, 92000, 85420],
                        borderColor: 'rgb(59, 130, 246)',
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        tension: 0.3
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false
                }
            });

            // Service Chart
            const serviceCtx = document.getElementById('serviceChart').getContext('2d');
            new Chart(serviceCtx, {
                type: 'doughnut',
                data: {
                    labels: ['Haircut', 'Beard', 'Facial', 'Coloring', 'Packages'],
                    datasets: [{
                        data: [45, 30, 15, 7, 3],
                        backgroundColor: [
                            'rgb(59, 130, 246)',
                            'rgb(16, 185, 129)',
                            'rgb(139, 92, 246)',
                            'rgb(245, 158, 11)',
                            'rgb(239, 68, 68)'
                        ]
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false
                }
            });

            // Monthly Revenue Chart
            const monthlyRevenueCtx = document.getElementById('monthlyRevenueChart').getContext('2d');
            new Chart(monthlyRevenueCtx, {
                type: 'bar',
                data: {
                    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                    datasets: [{
                        label: 'Revenue',
                        data: [21000, 23000, 19500, 21920],
                        backgroundColor: 'rgba(59, 130, 246, 0.8)'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false
                }
            });

            // Customer Chart
            const customerCtx = document.getElementById('customerChart').getContext('2d');
            new Chart(customerCtx, {
                type: 'pie',
                data: {
                    labels: ['New Customers', 'Returning Customers'],
                    datasets: [{
                        data: [42, 78],
                        backgroundColor: [
                            'rgb(59, 130, 246)',
                            'rgb(16, 185, 129)'
                        ]
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false
                }
            });
        }

        // Mobile menu toggle
        function toggleMobileMenu() {
            const menu = document.getElementById('mobileMenu');
            menu.classList.toggle('hidden');
        }

        // User menu toggle
        function toggleUserMenu() {
            const menu = document.getElementById('userMenu');
            menu.classList.toggle('hidden');
        }

        // Dark mode toggle
        function toggleDarkMode() {
            isDarkMode = !isDarkMode;
            document.body.classList.toggle('dark-mode');
            const icon = document.querySelector('.fa-moon, .fa-sun');
            if (isDarkMode) {
                icon.classList.remove('fa-moon');
                icon.classList.add('fa-sun');
            } else {
                icon.classList.remove('fa-sun');
                icon.classList.add('fa-moon');
            }
            showToast('Dark mode ' + (isDarkMode ? 'enabled' : 'disabled'), 'info');
        }

        // Language toggle
        function toggleLanguage() {
            currentLanguage = currentLanguage === 'en' ? 'hi' : 'en';
            showToast('Language changed to ' + (currentLanguage === 'hi' ? 'Hindi' : 'English'), 'info');
        }

        // Smooth scroll to section
        function scrollToSection(sectionId) {
            document.getElementById(sectionId).scrollIntoView({ behavior: 'smooth' });
        }

        // Navigation links smooth scroll
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const sectionId = link.getAttribute('href').substring(1);
                scrollToSection(sectionId);
                document.getElementById('mobileMenu').classList.add('hidden');
            });
        });

        // Service filter
        function filterServices(category) {
            const buttons = document.querySelectorAll('.service-filter');
            buttons.forEach(btn => {
                btn.classList.remove('bg-blue-600', 'text-white');
                btn.classList.add('hover:bg-gray-200');
            });
            event.target.classList.add('bg-blue-600', 'text-white');
            event.target.classList.remove('hover:bg-gray-200');
            
            const cards = document.querySelectorAll('.service-card');
            cards.forEach(card => {
                if (category === 'all' || card.dataset.category === category) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        }

        // Service selection
        function selectService(serviceName, price) {
            selectedService = serviceName;
            selectedServicePrice = price;
            
            document.getElementById('serviceName').textContent = serviceName;
            document.getElementById('servicePrice').textContent = price;
            document.getElementById('selectedService').classList.remove('hidden');
            document.getElementById('step1Next').disabled = false;
            
            // Update summary
            document.getElementById('summaryService').textContent = serviceName;
            updateTotal();
            
            scrollToSection('booking');
            showToast('Service selected: ' + serviceName, 'success');
        }

        // Barber selection
        function selectBarber(barberName) {
            selectedBarber = barberName;
            
            document.getElementById('barberName').textContent = barberName;
            document.getElementById('selectedBarber').classList.remove('hidden');
            document.getElementById('step2Next').disabled = false;
            
            // Update summary
            document.getElementById('summaryBarber').textContent = barberName;
            
            showToast('Barber selected: ' + barberName, 'success');
        }

        // View barber profile
        function viewBarberProfile(barberName) {
            showToast('Viewing profile for ' + barberName, 'info');
        }

        // Generate time slots
        function generateTimeSlots() {
            const dateInput = document.getElementById('appointmentDate');
            selectedDate = dateInput.value;
            
            if (!selectedDate) return;
            
            const timeSlotsContainer = document.getElementById('timeSlots');
            timeSlotsContainer.innerHTML = '';
            
            // Generate time slots from 9 AM to 8 PM
            const startHour = 9;
            const endHour = 20;
            const bookedSlots = generateBookedSlots(); // Simulated booked slots
            
            // Check if all slots are booked
            let allBooked = true;
            
            for (let hour = startHour; hour < endHour; hour++) {
                for (let minute = 0; minute < 60; minute += 30) {
                    const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
                    const isBooked = bookedSlots.includes(time);
                    
                    if (!isBooked) {
                        allBooked = false;
                    }
                    
                    const timeSlot = document.createElement('button');
                    timeSlot.className = `time-slot px-3 py-2 border rounded-lg text-sm ${
                        isBooked ? 'booked' : 'hover:bg-blue-100'
                    }`;
                    timeSlot.textContent = time;
                    timeSlot.disabled = isBooked;
                    
                    if (!isBooked) {
                        timeSlot.onclick = () => selectTime(time);
                    }
                    
                    timeSlotsContainer.appendChild(timeSlot);
                }
            }
            
            // Show waitlist option if all slots are booked
            if (allBooked) {
                document.getElementById('waitlistOption').classList.remove('hidden');
            } else {
                document.getElementById('waitlistOption').classList.add('hidden');
            }
        }

        // Generate random booked slots
        function generateBookedSlots() {
            const slots = [];
            const numSlots = Math.floor(Math.random() * 8) + 5;
            for (let i = 0; i < numSlots; i++) {
                const hour = Math.floor(Math.random() * 11) + 9;
                const minute = Math.random() < 0.5 ? '00' : '30';
                slots.push(`${hour.toString().padStart(2, '0')}:${minute}`);
            }
            return slots;
        }

        // Time selection
        function selectTime(time) {
            selectedTime = time;
            
            // Remove previous selection
            document.querySelectorAll('.time-slot').forEach(slot => {
                slot.classList.remove('selected');
            });
            
            // Add selection to clicked slot
            event.target.classList.add('selected');
            
            // Update display
            const dateObj = new Date(selectedDate);
            const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
            const formattedDate = dateObj.toLocaleDateString('en-IN', options);
            
            document.getElementById('dateTimeDisplay').textContent = `${formattedDate} at ${time}`;
            document.getElementById('selectedDateTime').classList.remove('hidden');
            document.getElementById('step3Next').disabled = false;
            
            // Update summary
            document.getElementById('summaryDateTime').textContent = `${formattedDate} at ${time}`;
            
            showToast('Time selected: ' + time, 'success');
        }

        // Join waitlist
        function joinWaitlist() {
            const name = prompt('Please enter your name:');
            const phone = prompt('Please enter your phone number:');
            
            if (name && phone) {
                waitlist.push({
                    name: name,
                    phone: phone,
                    date: selectedDate,
                    service: selectedService,
                    timestamp: new Date()
                });
                
                showToast('You have been added to the waitlist. We will notify you if a slot becomes available.', 'success');
                document.getElementById('waitlistOption').classList.add('hidden');
            }
        }

        // Navigation between steps
        function nextStep(step) {
            document.getElementById(`step${currentStep}`).classList.add('hidden');
            document.getElementById(`step${step}`).classList.remove('hidden');
            currentStep = step;
            updateProgressBar();
        }

        function previousStep(step) {
            document.getElementById(`step${currentStep}`).classList.add('hidden');
            document.getElementById(`step${step}`).classList.remove('hidden');
            currentStep = step;
            updateProgressBar();
        }

        // Update progress bar
        function updateProgressBar() {
            for (let i = 1; i < currentStep; i++) {
                document.getElementById(`progress${i}`).style.width = '100%';
                document.getElementById(`step${i}Indicator`).classList.add('bg-blue-600', 'text-white');
                document.getElementById(`step${i}Indicator`).classList.remove('bg-gray-300', 'text-gray-600');
                document.getElementById(`step${i}Indicator`).nextElementSibling.classList.remove('text-gray-600');
                document.getElementById(`step${i}Indicator`).nextElementSibling.classList.add('text-gray-800');
            }
        }

        // Update total with membership discount
        function updateTotal() {
            let total = selectedServicePrice;
            
            // Apply membership discount if applicable
            if (membershipPlan) {
                if (membershipPlan === 'Silver') {
                    membershipDiscount = Math.floor(total * 0.1);
                } else if (membershipPlan === 'Gold') {
                    membershipDiscount = Math.floor(total * 0.2);
                } else if (membershipPlan === 'Platinum') {
                    membershipDiscount = Math.floor(total * 0.3);
                }
                
                total -= membershipDiscount;
                document.getElementById('membershipDiscount').style.display = 'flex';
                document.getElementById('discountAmount').textContent = membershipDiscount;
            } else {
                document.getElementById('membershipDiscount').style.display = 'none';
            }
            
            document.getElementById('summaryTotal').textContent = '₹' + total;
        }

        // Confirm booking
        function confirmBooking() {
            const name = document.getElementById('customerName').value;
            const phone = document.getElementById('customerPhone').value;
            const email = document.getElementById('customerEmail').value;
            const specialRequests = document.getElementById('specialRequests').value;
            
            if (!name || !phone || !email) {
                showToast('Please fill in all required fields', 'error');
                return;
            }
            
            // Add loyalty points
            loyaltyPoints += Math.floor(selectedServicePrice / 10);
            
            // Save appointment
            const appointment = {
                id: Date.now(),
                service: selectedService,
                barber: selectedBarber,
                date: selectedDate,
                time: selectedTime,
                customer: name,
                phone: phone,
                email: email,
                price: selectedServicePrice - membershipDiscount,
                status: 'confirmed'
            };
            appointments.push(appointment);
            
            // Generate booking details
            const bookingDetails = `
                <div class="space-y-2">
                    <p><strong>Booking ID:</strong> #${appointment.id}</p>
                    <p><strong>Service:</strong> ${selectedService}</p>
                    <p><strong>Barber:</strong> ${selectedBarber}</p>
                    <p><strong>Date:</strong> ${new Date(selectedDate).toLocaleDateString('en-IN')}</p>
                    <p><strong>Time:</strong> ${selectedTime}</p>
                    <p><strong>Customer:</strong> ${name}</p>
                    <p><strong>Phone:</strong> ${phone}</p>
                    <p><strong>Email:</strong> ${email}</p>
                    ${specialRequests ? `<p><strong>Special Requests:</strong> ${specialRequests}</p>` : ''}
                    ${membershipDiscount > 0 ? `<p><strong>Membership Discount:</strong> ₹${membershipDiscount}</p>` : ''}
                    <p class="text-lg font-semibold text-blue-600 mt-4">Total Amount: ₹${appointment.price}</p>
                    <p class="text-sm text-green-600 mt-2">+${Math.floor(selectedServicePrice / 10)} Loyalty Points Earned!</p>
                </div>
            `;
            
            document.getElementById('bookingDetails').innerHTML = bookingDetails;
            document.getElementById('successModal').classList.remove('hidden');
            document.getElementById('successModal').classList.add('flex');
            
            // Send notification (simulated)
            sendNotification('Booking Confirmation', `Your appointment is confirmed for ${new Date(selectedDate).toLocaleDateString()} at ${selectedTime}`);
            
            // Reset form
            resetBookingForm();
        }

        // Send notification (simulated)
        function sendNotification(title, message) {
            if ('Notification' in window && Notification.permission === 'granted') {
                new Notification(title, {
                    body: message,
                    icon: 'https://picsum.photos/seed/logo/100/100'
                });
            }
        }

        // Download receipt
        function downloadReceipt() {
            showToast('Receipt downloaded successfully!', 'success');
        }

        // Share booking
        function shareBooking() {
            if (navigator.share) {
                navigator.share({
                    title: 'StyleCut Pro Appointment',
                    text: `I have an appointment at StyleCut Pro on ${new Date(selectedDate).toLocaleDateString()} at ${selectedTime}`,
                    url: window.location.href
                });
            } else {
                showToast('Sharing not supported on this device', 'error');
            }
        }

        // Reset booking form
        function resetBookingForm() {
            selectedService = null;
            selectedServicePrice = 0;
            selectedBarber = null;
            selectedDate = null;
            selectedTime = null;
            currentStep = 1;
            membershipDiscount = 0;
            
            document.getElementById('selectedService').classList.add('hidden');
            document.getElementById('selectedBarber').classList.add('hidden');
            document.getElementById('selectedDateTime').classList.add('hidden');
            document.getElementById('step1Next').disabled = true;
            document.getElementById('step2Next').disabled = true;
            document.getElementById('step3Next').disabled = true;
            
            document.querySelectorAll('.booking-step').forEach(step => {
                step.classList.add('hidden');
            });
            document.getElementById('step1').classList.remove('hidden');
            
            // Clear form fields
            document.getElementById('customerName').value = '';
            document.getElementById('customerPhone').value = '';
            document.getElementById('customerEmail').value = '';
            document.getElementById('specialRequests').value = '';
            document.getElementById('appointmentDate').value = '';
            document.getElementById('timeSlots').innerHTML = '';
            
            // Reset progress bar
            for (let i = 1; i <= 3; i++) {
                document.getElementById(`progress${i}`).style.width = '0%';
                document.getElementById(`step${i}Indicator`).classList.remove('bg-blue-600', 'text-white');
                document.getElementById(`step${i}Indicator`).classList.add('bg-gray-300', 'text-gray-600');
                document.getElementById(`step${i}Indicator`).nextElementSibling.classList.add('text-gray-600');
                document.getElementById(`step${i}Indicator`).nextElementSibling.classList.remove('text-gray-800');
            }
        }

        // Modal functions
        function showModal(modalId) {
            document.getElementById(modalId).classList.remove('hidden');
            document.getElementById(modalId).classList.add('flex');
        }

        function closeModal(modalId) {
            document.getElementById(modalId).classList.add('hidden');
            document.getElementById(modalId).classList.remove('flex');
        }

        function showLogin() {
            closeModal('registerModal');
            closeModal('userMenu');
            showModal('loginModal');
        }

        function showRegister() {
            closeModal('loginModal');
            closeModal('userMenu');
            showModal('registerModal');
        }

        function showAppointments() {
            closeModal('userMenu');
            loadAppointments();
            showModal('appointmentsModal');
        }

        function showLoyaltyPoints() {
            closeModal('userMenu');
            showModal('loyaltyModal');
        }

        function showGiftCards() {
            showModal('giftCardsModal');
        }

        function showMembershipPlans() {
            showModal('membershipModal');
        }

        function showReferralProgram() {
            closeModal('userMenu');
            showModal('referralModal');
        }

        function showNotifications() {
            closeModal('userMenu');
            showModal('notificationsModal');
        }

        function showAdminPanel() {
            closeModal('userMenu');
            showModal('adminModal');
            showAdminTab('dashboard');
            // Initialize charts when admin panel is opened
            setTimeout(() => {
                if (document.getElementById('revenueChart')) {
                    initCharts();
                }
            }, 100);
        }

        function showAllProducts() {
            showModal('allProductsModal');
        }

        function showAllReviews() {
            showModal('allReviewsModal');
        }

        function showFeedbackForm() {
            showModal('feedbackModal');
        }

        function showScanner() {
            closeModal('userMenu');
            showModal('scannerModal');
        }

        // Admin panel tabs
        function showAdminTab(tabName) {
            // Hide all tab contents
            document.querySelectorAll('.admin-tab-content').forEach(tab => {
                tab.classList.add('hidden');
            });
            
            // Remove active class from all tabs
            document.querySelectorAll('.admin-tab').forEach(tab => {
                tab.classList.remove('border-b-2', 'border-blue-600', 'text-blue-600');
                tab.classList.add('text-gray-600');
            });
            
            // Show selected tab content
            document.getElementById('admin' + tabName.charAt(0).toUpperCase() + tabName.slice(1)).classList.remove('hidden');
            
            // Add active class to selected tab
            event.target.classList.add('border-b-2', 'border-blue-600', 'text-blue-600');
            event.target.classList.remove('text-gray-600');
        }

        // Load appointments
        function loadAppointments() {
            const appointmentsList = document.getElementById('appointmentsList');
            if (appointments.length === 0) {
                appointmentsList.innerHTML = '<p class="text-center text-gray-500">No appointments found</p>';
                return;
            }
            
            appointmentsList.innerHTML = appointments.map(apt => `
                <div class="border rounded-lg p-4">
                    <div class="flex justify-between items-start mb-2">
                        <div>
                            <h4 class="font-semibold">${apt.service}</h4>
                            <p class="text-sm text-gray-600">with ${apt.barber}</p>
                        </div>
                        <span class="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">${apt.status}</span>
                    </div>
                    <div class="text-sm text-gray-600 mb-2">
                        <p><i class="fas fa-calendar mr-1"></i> ${new Date(apt.date).toLocaleDateString()}</p>
                        <p><i class="fas fa-clock mr-1"></i> ${apt.time}</p>
                    </div>
                    <div class="flex gap-2">
                        <button onclick="rescheduleAppointment(${apt.id})" class="text-blue-600 hover:text-blue-700 text-sm">
                            <i class="fas fa-edit mr-1"></i>Reschedule
                        </button>
                        <button onclick="cancelAppointment(${apt.id})" class="text-red-600 hover:text-red-700 text-sm">
                            <i class="fas fa-times mr-1"></i>Cancel
                        </button>
                    </div>
                </div>
            `).join('');
        }

        // Cancel appointment
        function cancelAppointment(id) {
            if (confirm('Are you sure you want to cancel this appointment?')) {
                appointments = appointments.filter(apt => apt.id !== id);
                loadAppointments();
                showToast('Appointment cancelled successfully', 'success');
            }
        }

        // Reschedule appointment
        function rescheduleAppointment(id) {
            showToast('Reschedule feature coming soon!', 'info');
        }

        // Gallery functions
        function openGallery(index) {
            currentImageIndex = index;
            document.getElementById('galleryImage').src = galleryImages[index];
            showModal('galleryModal');
        }

        function previousImage() {
            currentImageIndex = (currentImageIndex - 1 + galleryImages.length) % galleryImages.length;
            document.getElementById('galleryImage').src = galleryImages[currentImageIndex];
        }

        function nextImage() {
            currentImageIndex = (currentImageIndex + 1) % galleryImages.length;
            document.getElementById('galleryImage').src = galleryImages[currentImageIndex];
        }

        // Cart functions
        function addToCart(productName, price) {
            const existingItem = cart.find(item => item.name === productName);
            
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({
                    name: productName,
                    price: price,
                    quantity: 1
                });
            }
            
            showToast(`${productName} added to cart`, 'success');
            updateCartTotal();
        }

        function updateCartTotal() {
            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            document.getElementById('cartTotal').textContent = '₹' + total;
        }

        function checkout() {
            if (cart.length === 0) {
                showToast('Your cart is empty', 'error');
                return;
            }
            
            showToast('Proceeding to checkout...', 'info');
            // In a real application, this would redirect to a checkout page
        }

        // Membership functions
        function selectMembership(plan, price) {
            membershipPlan = plan;
            showToast(`You have selected the ${plan} membership plan`, 'success');
            closeModal('membershipModal');
            updateTotal();
        }

        // Referral functions
        function copyReferralCode() {
            const referralCode = 'STYLECUT2024';
            navigator.clipboard.writeText(referralCode);
            showToast('Referral code copied to clipboard!', 'success');
        }

        // Feedback functions
        function setRating(stars) {
            rating = stars;
            
            // Update star display
            const starElements = document.querySelectorAll('#feedbackModal .fa-star');
            starElements.forEach((star, index) => {
                if (index < stars) {
                    star.classList.remove('text-gray-300');
                    star.classList.add('text-yellow-400');
                } else {
                    star.classList.remove('text-yellow-400');
                    star.classList.add('text-gray-300');
                }
            });
        }

        function submitFeedback(event) {
            event.preventDefault();
            showToast('Thank you for your feedback!', 'success');
            closeModal('feedbackModal');
        }

        // Search functions
        function performSearch() {
            const searchTerm = document.getElementById('searchInput').value.toLowerCase();
            
            if (searchTerm.length < 2) {
                // Reset highlights
                document.querySelectorAll('.search-highlight').forEach(el => {
                    el.outerHTML = el.innerHTML;
                });
                return;
            }
            
            // Highlight search term in service names
            document.querySelectorAll('.service-card h3, .product-card h3').forEach(el => {
                const text = el.textContent;
                const regex = new RegExp(`(${searchTerm})`, 'gi');
                if (regex.test(text)) {
                    el.innerHTML = text.replace(regex, '<span class="search-highlight">$1</span>');
                }
            });
            
            // Filter services based on search term
            document.querySelectorAll('.service-card').forEach(card => {
                const serviceName = card.querySelector('h3').textContent.toLowerCase();
                const serviceDesc = card.querySelector('p').textContent.toLowerCase();
                
                if (serviceName.includes(searchTerm) || serviceDesc.includes(searchTerm)) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        }

        function toggleAdvancedFilters() {
            const filters = document.getElementById('advancedFilters');
            filters.classList.toggle('hidden');
        }

        function clearSearch() {
            document.getElementById('searchInput').value = '';
            document.getElementById('advancedFilters').classList.add('hidden');
            
            // Reset all service cards visibility
            document.querySelectorAll('.service-card').forEach(card => {
                card.style.display = 'block';
            });
            
            // Remove highlights
            document.querySelectorAll('.search-highlight').forEach(el => {
                el.outerHTML = el.innerHTML;
            });
        }

        // QR Scanner functions
        function showScanner() {
            showModal('scannerModal');
        }

        function startScanning() {
            if (!html5QrCode) {
                html5QrCode = new Html5Qrcode("qr-reader", {
                    fps: 10,
                    qrbox: { width: 250, height: 250 },
                    aspectRatio: 1.0
                });
                
                html5QrCode.start(
                    { facingMode: "environment" },
                    (decodedText) => {
                        handleScanSuccess(decodedText);
                    },
                    (errorMessage) => {
                        // Handle scan error silently
                    }
                );
            }
            
            showToast('Scanner started. Point your camera at a QR code.', 'info');
        }

        function stopScanning() {
            if (html5QrCode) {
                html5QrCode.stop();
                html5QrCode.clear();
                html5QrCode = null;
            }
            
            showToast('Scanner stopped.', 'info');
        }

        function handleScanSuccess(decodedText) {
            // Display the scanned text
            document.getElementById('scannedText').textContent = decodedText;
            document.getElementById('scannerResult').classList.remove('hidden');
            
            // Process the scanned text based on its content
            processScannedData(decodedText);
            
            // Stop scanning after successful scan
            stopScanning();
        }

        function processScannedData(data) {
            // Check if it's a membership card
            if (data.includes('MEMBERSHIP')) {
                const membershipType = data.split(':')[1];
                showToast(`Membership card detected: ${membershipType}`, 'success');
                return;
            }
            
            // Check if it's a gift card
            if (data.includes('GIFTCARD')) {
                const cardValue = data.split(':')[1];
                showToast(`Gift card detected: ₹${cardValue}`, 'success');
                return;
            }
            
            // Check if it's a referral code
            if (data === 'STYLECUT2024') {
                showToast('Referral code detected! You earned 500 loyalty points.', 'success');
                loyaltyPoints += 500;
                return;
            }
            
            // Check if it's a product barcode
            if (data.includes('PRODUCT')) {
                const productId = data.split(':')[1];
                showToast(`Product detected: ${productId}`, 'success');
                return;
            }
            
            // Check if it's an appointment QR
            if (data.includes('APPOINTMENT')) {
                const appointmentId = data.split(':')[1];
                showToast(`Appointment QR detected: ${appointmentId}`, 'success');
                return;
            }
            
            // Default handling for unknown QR codes
            showToast('QR code scanned: ' + data, 'info');
        }

        // Chat functions
        function toggleChat() {
            const chatWindow = document.getElementById('chatWindow');
            chatWindow.style.display = chatWindow.style.display === 'flex' ? 'none' : 'flex';
        }

        function sendMessage() {
            const input = document.getElementById('chatInput');
            const message = input.value.trim();
            if (!message) return;
            
            const messagesContainer = document.getElementById('chatMessages');
            
            // Add user message
            const userMessage = document.createElement('div');
            userMessage.className = 'message user';
            userMessage.innerHTML = `<p>${message}</p>`;
            messagesContainer.appendChild(userMessage);
            
            // Clear input
            input.value = '';
            
            // Simulate bot response
            setTimeout(() => {
                const botMessage = document.createElement('div');
                botMessage.className = 'message bot';
                
                // Simple response based on keywords
                let response = "Thank you for your message! Our team will get back to you soon.";
                
                if (message.toLowerCase().includes('price') || message.toLowerCase().includes('cost')) {
                    response = "Our services start from ₹199. You can view all our services and prices on our website.";
                } else if (message.toLowerCase().includes('appointment') || message.toLowerCase().includes('booking')) {
                    response = "You can book an appointment through our website or by calling us at +91 98765 43210.";
                } else if (message.toLowerCase().includes('location') || message.toLowerCase().includes('address')) {
                    response = "We are located at 123 Style Street, Mumbai, Maharashtra 400001.";
                } else if (message.toLowerCase().includes('hours') || message.toLowerCase().includes('timing')) {
                    response = "We are open Mon-Sat: 9:00 AM - 8:00 PM and Sunday: 10:00 AM - 6:00 PM.";
                } else if (message.toLowerCase().includes('scanner') || message.toLowerCase().includes('qr')) {
                    response = "You can use our QR scanner to scan membership cards, gift cards, and referral codes. Look for the QR scanner button in the menu.";
                }
                
                botMessage.innerHTML = `<p>${response}</p>`;
                messagesContainer.appendChild(botMessage);
                messagesContainer.scrollTop = messagesContainer.scrollHeight;
            }, 1000);
            
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }

        function handleChatKeypress(event) {
            if (event.key === 'Enter') {
                sendMessage();
            }
        }

        // Toast notification
        function showToast(message, type = 'info') {
            const toast = document.createElement('div');
            toast.className = `toast bg-white rounded-lg shadow-lg p-4 mb-4 flex items-center space-x-3`;
            
            const icons = {
                success: 'fa-check-circle text-green-500',
                error: 'fa-exclamation-circle text-red-500',
                info: 'fa-info-circle text-blue-500',
                warning: 'fa-exclamation-triangle text-yellow-500'
            };
            
            toast.innerHTML = `
                <i class="fas ${icons[type]} text-xl"></i>
                <span class="font-medium">${message}</span>
            `;
            
            document.getElementById('toastContainer').appendChild(toast);
            
            setTimeout(() => {
                toast.style.opacity = '0';
                setTimeout(() => toast.remove(), 300);
            }, 3000);
        }

        // Form submissions
        function login(event) {
            event.preventDefault();
            showToast('Login successful!', 'success');
            closeModal('loginModal');
        }

        function register(event) {
            event.preventDefault();
            showToast('Registration successful! Please login.', 'success');
            closeModal('registerModal');
            showModal('loginModal');
        }

        function sendMessage(event) {
            event.preventDefault();
            showToast('Message sent successfully!', 'success');
            event.target.reset();
        }

        function subscribeNewsletter(event) {
            event.preventDefault();
            showToast('Subscribed to newsletter successfully!', 'success');
            event.target.reset();
        }

        // Initialize
        document.addEventListener('DOMContentLoaded', () => {
            // Set minimum date to today
            const dateInput = document.getElementById('appointmentDate');
            const today = new Date().toISOString().split('T')[0];
            dateInput.min = today;
            
            // Initialize map
            setTimeout(initMap, 100);
            
            // Request notification permission
            if ('Notification' in window && Notification.permission === 'default') {
                Notification.requestPermission();
            }
            
            // Add some sample appointments
            appointments.push({
                id: 1,
                service: 'Classic Haircut',
                barber: 'Rahul Sharma',
                date: '2024-03-20',
                time: '14:00',
                customer: 'John Doe',
                phone: '+91 9876543210',
                email: 'john@example.com',
                price: 299,
                status: 'confirmed'
            });
            
            // Add sample cart items
            cart.push({
                name: 'Premium Hair Oil',
                price: 499,
                quantity: 1
            });
            
            updateCartTotal();
        });

        // Close modals when clicking outside
        window.onclick = function(event) {
            if (event.target.classList.contains('fixed')) {
                event.target.classList.add('hidden');
                event.target.classList.remove('flex');
            }
        }