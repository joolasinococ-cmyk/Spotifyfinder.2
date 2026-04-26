const userFeedbackStore = {};

const modalElements = {
    modal: document.getElementById('spot-modal'),
    image: document.getElementById('modal-image'),
    name: document.getElementById('modal-name'),
    price: document.getElementById('modal-price'),
    priceNote: document.getElementById('modal-price-note'),
    location: document.getElementById('modal-location'),
    description: document.getElementById('modal-description'),
    contact: document.getElementById('modal-contact'),
    directions: document.getElementById('modal-directions'),
    stars: document.getElementById('modal-stars'),
    ratingScore: document.getElementById('modal-rating-score'),
    ratingCount: document.getElementById('modal-rating-count'),
    feedback: document.getElementById('modal-feedback'),
    feedbackForm: document.getElementById('feedback-form')
};

function openModal(card) {
    requestAnimationFrame(() => {
        const image = card.querySelector('.spot-image');
        const name = card.querySelector('.spot-name');
        const price = card.querySelector('.spot-price');
        const location = card.querySelector('.spot-location');
        const details = card.querySelector('.spot-details');
        
        const contact = card.getAttribute('data-contact') || 'Contact information not available';
        const rating = card.getAttribute('data-rating') || '4.0';
        const reviews = card.getAttribute('data-reviews') || '100';
        const feedback = card.getAttribute('data-feedback') || 'No reviews yet.';
        const mapsUrl = card.getAttribute('data-maps') || '#';
        const spotId = card.id;

        modalElements.image.src = image.src;
        modalElements.image.alt = image.alt;
        modalElements.name.textContent = name.textContent;
        modalElements.price.innerHTML = price.innerHTML;
        modalElements.priceNote.textContent = getPriceNote(name.textContent);
        modalElements.location.textContent = location.textContent;
        modalElements.description.textContent = details.textContent;
        modalElements.contact.innerHTML = formatContact(contact);
        modalElements.directions.href = mapsUrl;
        modalElements.stars.textContent = getStarRating(rating);
        modalElements.ratingScore.textContent = rating;
        modalElements.ratingCount.textContent = `(${reviews} reviews)`;
        
        const allFeedback = getAllFeedback(spotId, feedback);
        modalElements.feedback.innerHTML = formatFeedback(allFeedback);
        
        resetFeedbackForm(spotId);
        
        modalElements.modal.classList.add('active');
        document.body.classList.add('modal-open');
    });
}

function getPriceNote(spotName) {
    const notes = {
        'Cagayan de Oro River': 'Price per person for standard rafting package',
        'Seven Seas Waterpark': 'Weekdays ₱799, Weekends ₱999 per person',
        'Mapawa Nature Park': 'Environmental fee only. Activities have separate fees',
        'Palalan Falls': 'Entrance fee per person to private area',
        'Centrio Mall': 'Free entry. Parking and shopping separate',
        'Macahambus Adventure Park': 'Entrance fee per person',
        'Eden Solace': 'Entrance fee per person',
        'Higala Ridge': 'Entrance fee per person',
        'Malasag Gardens': 'Entrance fee per person',
        'Museo de Oro': 'Students ₱30, Adults ₱50 per person',
        'Dahilayan Adventure Park': 'Entrance ₱100, Zipline packages start at ₱600 per person',
        'St. Augustine Cathedral': 'Free entry. Donations welcome',
        'McArthur Park': 'Free entry. Public park'
    };
    return notes[spotName] || 'Price per person';
}

function formatContact(contact) {
    return contact.split('|').map(item => {
        const trimmed = item.trim();
        if (trimmed.includes('Phone:')) {
            return `<div><strong>📱</strong> ${trimmed.replace('Phone:', '').trim()}</div>`;
        } else if (trimmed.includes('Email:')) {
            return `<div><strong>✉️</strong> ${trimmed.replace('Email:', '').trim()}</div>`;
        } else if (trimmed.includes('Facebook:')) {
            return `<div><strong>💬</strong> ${trimmed.replace('Facebook:', '').trim()}</div>`;
        } else if (trimmed.includes('Website:')) {
            return `<div><strong>🌐</strong> ${trimmed.replace('Website:', '').trim()}</div>`;
        } else if (trimmed.includes('Note:')) {
            return `<div style="color: #888; font-size: 0.85rem; margin-top: 8px;"><em>${trimmed}</em></div>`;
        } else {
            return `<div>${trimmed}</div>`;
        }
    }).join('');
}

function getStarRating(rating) {
    const num = parseFloat(rating);
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        if (i <= num) {
            stars += '★';
        } else if (i - 0.5 <= num) {
            stars += '½';
        } else {
            stars += '☆';
        }
    }
    return stars;
}

function formatFeedback(feedback) {
    const reviews = feedback.split('|');
    return reviews.map((review, index) => {
        let text = review.trim();
        let rating = '';
        let author = `Visitor ${index + 1}`;
        
        if (text.includes('--rating:')) {
            const match = text.match(/--rating:(\d)--/);
            if (match) {
                rating = getStarRating(match[1]);
                text = text.replace(/--rating:\d--/, '').trim();
            }
        }
        
        if (text.includes('--by:')) {
            const match = text.match(/--by:([^--]+)--/);
            if (match) {
                author = match[1];
                text = text.replace(/--by:[^--]+--/, '').trim();
            }
        }
        
        return `
            <div class="feedback-item">
                ${rating ? `<div class="feedback-rating" style="color: #FFD700; margin-bottom: 5px;">${rating}</div>` : ''}
                <div class="feedback-text">"${text}"</div>
                <div class="feedback-author">— ${author}</div>
            </div>
        `;
    }).join('');
}

function getAllFeedback(spotId, originalFeedback) {
    let allFeedback = originalFeedback;
    
    if (userFeedbackStore[spotId]) {
        const userReviews = userFeedbackStore[spotId].map(review => {
            return `${review.comment} --rating:${review.rating}-- --by:${review.name}--`;
        }).join('|');
        allFeedback = allFeedback + '|' + userReviews;
    }
    
    return allFeedback;
}

function initStarRating() {
    const starContainer = document.getElementById('star-rating-input');
    const ratingInput = document.getElementById('reviewer-rating');
    const stars = starContainer.querySelectorAll('.star');
    
    stars.forEach(star => {
        star.addEventListener('click', function() {
            const value = parseInt(this.getAttribute('data-value'));
            ratingInput.value = value;
            updateStars(value);
        });
        
        star.addEventListener('mouseenter', function() {
            const value = parseInt(this.getAttribute('data-value'));
            previewStars(value);
        });
    });
    
    starContainer.addEventListener('mouseleave', function() {
        const currentValue = parseInt(ratingInput.value);
        updateStars(currentValue);
    });
}

function updateStars(value) {
    const stars = document.querySelectorAll('#star-rating-input .star');
    stars.forEach(star => {
        const starValue = parseInt(star.getAttribute('data-value'));
        if (starValue <= value) {
            star.textContent = '★';
            star.classList.add('active');
        } else {
            star.textContent = '☆';
            star.classList.remove('active');
        }
    });
}

function previewStars(value) {
    const stars = document.querySelectorAll('#star-rating-input .star');
    stars.forEach(star => {
        const starValue = parseInt(star.getAttribute('data-value'));
        if (starValue <= value) {
            star.textContent = '★';
        } else {
            star.textContent = '☆';
        }
    });
}

function submitFeedback(event) {
    event.preventDefault();
    
    const spotId = document.getElementById('feedback-spot-id').value;
    const name = document.getElementById('reviewer-name').value;
    const rating = parseInt(document.getElementById('reviewer-rating').value);
    const comment = document.getElementById('reviewer-comment').value;
    
    if (rating === 0) {
        alert('Please select a star rating!');
        return;
    }
    
    if (!userFeedbackStore[spotId]) {
        userFeedbackStore[spotId] = [];
    }
    
    userFeedbackStore[spotId].push({
        name: name,
        rating: rating,
        comment: comment,
        date: new Date().toISOString()
    });
    
    const card = document.getElementById(spotId);
    const originalFeedback = card.getAttribute('data-feedback');
    const allFeedback = getAllFeedback(spotId, originalFeedback);
    document.getElementById('modal-feedback').innerHTML = formatFeedback(allFeedback);
    
    const form = document.getElementById('feedback-form');
    form.innerHTML = '<div class="feedback-success">✓ Thank you! Your review has been added.</div>';
    
    setTimeout(() => {
        resetFeedbackForm(spotId);
    }, 3000);
}

function resetFeedbackForm(spotId) {
    const form = document.getElementById('feedback-form');
    form.innerHTML = `
        <input type="hidden" id="feedback-spot-id" value="${spotId || ''}">
        
        <div class="form-group">
            <label for="reviewer-name">Your Name</label>
            <input type="text" id="reviewer-name" required placeholder="Enter your name">
        </div>
        
        <div class="form-group">
            <label for="reviewer-rating">Your Rating</label>
            <div class="star-rating-input" id="star-rating-input">
                <span class="star" data-value="1">☆</span>
                <span class="star" data-value="2">☆</span>
                <span class="star" data-value="3">☆</span>
                <span class="star" data-value="4">☆</span>
                <span class="star" data-value="5">☆</span>
            </div>
            <input type="hidden" id="reviewer-rating" value="0" required>
        </div>
        
        <div class="form-group">
            <label for="reviewer-comment">Your Review</label>
            <textarea id="reviewer-comment" rows="3" required placeholder="Share your experience..."></textarea>
        </div>
        
        <button type="submit" class="submit-review-btn">Submit Review</button>
    `;
    
    initStarRating();
}

function closeModal() {
    const modal = document.getElementById('spot-modal');
    modal.classList.remove('active');
    document.body.classList.remove('modal-open');
}

document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        closeModal();
    }
});

function showPage(pageName) {
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => {
        page.classList.remove('active');
    });
    
    const selectedPage = document.getElementById('page-' + pageName);
    if (selectedPage) {
        selectedPage.classList.add('active');
    }
    
    const menuLinks = document.querySelectorAll('.menu-items a');
    menuLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('onclick') && link.getAttribute('onclick').includes(pageName)) {
            link.classList.add('active');
        }
    });
    
    const mobileMenu = document.querySelector('.mobile-menu');
    if (mobileMenu) {
        mobileMenu.classList.remove('active');
    }
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function scrollToSpot(spotId) {
    document.querySelector('.dropdown').classList.remove('active');
    
    showPage('home');
    
    setTimeout(() => {
        const spotElement = document.getElementById(spotId);
        if (spotElement) {
            spotElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
            
            spotElement.classList.add('highlight');
            setTimeout(() => spotElement.classList.remove('highlight'), 1000);
            
            setTimeout(() => openModal(spotElement), 300);
        }
    }, 50);
}

function toggleMobileMenu() {
    let mobileMenu = document.querySelector('.mobile-menu');
    
    if (!mobileMenu) {
        mobileMenu = document.createElement('div');
        mobileMenu.className = 'mobile-menu';
        mobileMenu.innerHTML = `
            <a href="#" onclick="showPage('home'); return false;">Home</a>
            <a href="#" onclick="showPage('categories'); return false;">Categories</a>
            <a href="#" onclick="showPage('about'); return false;">About</a>
            <a href="#" onclick="showPage('contact'); return false;">Contact</a>
            <div>Spots</div>
            <a href="#" onclick="scrollToSpot('spot-rafting'); return false;" style="padding-left: 20px; font-size: 0.95rem;">Cagayan de Oro River</a>
            <a href="#" onclick="scrollToSpot('spot-waterpark'); return false;" style="padding-left: 20px; font-size: 0.95rem;">Seven Seas Waterpark</a>
            <a href="#" onclick="scrollToSpot('spot-mapawa'); return false;" style="padding-left: 20px; font-size: 0.95rem;">Mapawa Nature Park</a>
            <a href="#" onclick="scrollToSpot('spot-palalan'); return false;" style="padding-left: 20px; font-size: 0.95rem;">Palalan Falls</a>
            <a href="#" onclick="scrollToSpot('spot-centrio'); return false;" style="padding-left: 20px; font-size: 0.95rem;">Centrio Mall</a>
            <a href="#" onclick="scrollToSpot('spot-macahambus'); return false;" style="padding-left: 20px; font-size: 0.95rem;">Macahambus Adventure Park</a>
            <a href="#" onclick="scrollToSpot('spot-eden'); return false;" style="padding-left: 20px; font-size: 0.95rem;">Eden Solace</a>
            <a href="#" onclick="scrollToSpot('spot-higala'); return false;" style="padding-left: 20px; font-size: 0.95rem;">Higala Ridge</a>
            <a href="#" onclick="scrollToSpot('spot-gardens'); return false;" style="padding-left: 20px; font-size: 0.95rem;">Malasag Gardens</a>
            <a href="#" onclick="scrollToSpot('spot-museo'); return false;" style="padding-left: 20px; font-size: 0.95rem;">Museo de Oro</a>
            <a href="#" onclick="scrollToSpot('spot-dahilayan'); return false;" style="padding-left: 20px; font-size: 0.95rem;">Dahilayan Adventure Park</a>
            <a href="#" onclick="scrollToSpot('spot-sinulog'); return false;" style="padding-left: 20px; font-size: 0.95rem;">St. Augustine Cathedral</a>
            <a href="#" onclick="scrollToSpot('spot-mcdo'); return false;" style="padding-left: 20px; font-size: 0.95rem;">McArthur Park</a>
        `;
        document.body.appendChild(mobileMenu);
    }
    
    mobileMenu.classList.toggle('active');
}

const spotCategories = {
    'adventure': ['spot-rafting', 'spot-macahambus', 'spot-waterpark', 'spot-dahilayan'],
    'nature': ['spot-mapawa', 'spot-palalan', 'spot-eden', 'spot-gardens'],
    'city': ['spot-centrio', 'spot-sinulog'],
    'relaxation': ['spot-eden', 'spot-higala'],
    'family': ['spot-waterpark', 'spot-centrio', 'spot-gardens'],
    'budget': ['spot-mapawa', 'spot-eden', 'spot-higala', 'spot-centrio', 'spot-sinulog', 'spot-mcdo'],
    'history': ['spot-museo', 'spot-sinulog', 'spot-mcdo']
};

function filterByCategory(category) {
    const resultsDiv = document.getElementById('category-results');
    const filteredContainer = document.getElementById('filtered-spots');
    const spotIds = spotCategories[category] || [];
    
    filteredContainer.innerHTML = '';
    
    spotIds.forEach(id => {
        const originalSpot = document.getElementById(id);
        if (originalSpot) {
            const clone = originalSpot.cloneNode(true);
            clone.removeAttribute('id');
            clone.onclick = function() { openModal(this); };
            filteredContainer.appendChild(clone);
        }
    });
    
    resultsDiv.style.display = 'block';
    
    resultsDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function hideCategoryResults() {
    const resultsDiv = document.getElementById('category-results');
    resultsDiv.style.display = 'none';
}

function handleSubmit(event) {
    event.preventDefault();
    
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const subject = document.getElementById('subject').value;
    const message = document.getElementById('message').value;
    
    if (!name || !email || !subject || !message) {
        alert('Please fill in all fields.');
        return;
    }
    
    alert(`Thank you, ${name}! Your message has been sent. We'll get back to you at ${email} soon.`);
    
    event.target.reset();
}

document.addEventListener('click', function(event) {
    const mobileMenu = document.querySelector('.mobile-menu');
    const menuToggle = document.querySelector('.menu-toggle');
    
    if (mobileMenu && mobileMenu.classList.contains('active')) {
        if (!mobileMenu.contains(event.target) && !menuToggle.contains(event.target)) {
            mobileMenu.classList.remove('active');
        }
    }
});

document.addEventListener('DOMContentLoaded', function() {
    const spotImages = document.querySelectorAll('.spot-image');
    spotImages.forEach(img => {
        const preload = new Image();
        preload.src = img.src;
    });
    
    showPage('home');
    initStarRating();
    
    document.querySelector('.dropdown > a').addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        this.parentElement.classList.toggle('active');
    });
    
    document.addEventListener('click', function(e) {
        const dropdown = document.querySelector('.dropdown');
        if (!dropdown.contains(e.target)) {
            dropdown.classList.remove('active');
        }
    });
});