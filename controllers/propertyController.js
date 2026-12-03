import { Property } from '../models/Property.js';
import { Inquiry } from '../models/Inquiry.js';
import { sampleProperties } from '../data/sampleProperties.js';
import { getMongoStatus } from '../config/db.js';

// In-memory demo store for inquiries and users when MongoDB is offline
export const demoInquiries = [];

// Helper to filter in-memory properties
function filterInMemory(query) {
  let list = [...sampleProperties];
  const { search, city, propertyType, bhk, minRent, maxRent, sort } = query;

  if (search && search.trim()) {
    const term = search.trim().toLowerCase();
    list = list.filter(p =>
      p.title.toLowerCase().includes(term) ||
      p.city.toLowerCase().includes(term) ||
      p.locality.toLowerCase().includes(term) ||
      p.fullAddress.toLowerCase().includes(term) ||
      p.description.toLowerCase().includes(term)
    );
  }

  if (city && city !== 'All Cities' && city.trim()) {
    list = list.filter(p => p.city.toLowerCase() === city.trim().toLowerCase());
  }

  if (propertyType && propertyType !== 'All Types' && propertyType.trim()) {
    list = list.filter(p => p.propertyType.toLowerCase() === propertyType.trim().toLowerCase());
  }

  if (bhk && bhk !== 'All BHK' && bhk !== '') {
    const bhkNum = parseInt(bhk, 10);
    if (bhkNum >= 4) {
      list = list.filter(p => p.bhk >= 4);
    } else {
      list = list.filter(p => p.bhk === bhkNum);
    }
  }

  if (minRent) {
    const min = parseFloat(minRent);
    if (!isNaN(min)) list = list.filter(p => p.rentMonthly >= min);
  }

  if (maxRent) {
    const max = parseFloat(maxRent);
    if (!isNaN(max)) list = list.filter(p => p.rentMonthly <= max);
  }

  // Sorting
  if (sort === 'rent_asc') {
    list.sort((a, b) => a.rentMonthly - b.rentMonthly);
  } else if (sort === 'rent_desc') {
    list.sort((a, b) => b.rentMonthly - a.rentMonthly);
  } else if (sort === 'area_desc') {
    list.sort((a, b) => b.areaSqFt - a.areaSqFt);
  } else {
    // Default: featured first, then standard order
    list.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
  }

  return list;
}

// Extract unique cities and count
export function getCityStats(properties) {
  const stats = {};
  properties.forEach(p => {
    stats[p.city] = (stats[p.city] || 0) + 1;
  });
  return stats;
}

export const getHomepage = async (req, res) => {
  try {
    const mongoStatus = getMongoStatus();
    let properties = [];

    if (mongoStatus.connected) {
      properties = await Property.find().sort({ featured: -1, createdAt: -1 }).lean();
      if (!properties.length) properties = sampleProperties;
    } else {
      properties = sampleProperties;
    }

    const featured = properties.filter(p => p.featured).slice(0, 6);
    const recent = properties.slice(0, 6);
    const cityStats = getCityStats(properties);

    res.render('pages/index', {
      title: 'Nestify - Find Verified Rental Homes in India',
      featured,
      recent,
      cityStats,
      allCities: Object.keys(cityStats).sort(),
      mongoStatus,
      activeNav: 'home',
    });
  } catch (error) {
    console.error('Homepage error:', error);
    res.render('pages/index', {
      title: 'Nestify - Find Verified Rental Homes in India',
      featured: sampleProperties.filter(p => p.featured).slice(0, 6),
      recent: sampleProperties.slice(0, 6),
      cityStats: getCityStats(sampleProperties),
      allCities: ['Bangalore', 'Delhi', 'Hyderabad', 'Kanpur', 'Lucknow', 'Mumbai', 'Noida', 'Pune'],
      mongoStatus: { connected: false, status: 'Demo Fallback Mode' },
      activeNav: 'home',
    });
  }
};

export const getProperties = async (req, res) => {
  try {
    const mongoStatus = getMongoStatus();
    let properties = [];

    if (mongoStatus.connected) {
      const filter = {};
      const { search, city, propertyType, bhk, minRent, maxRent, sort } = req.query;

      if (search && search.trim()) {
        const regex = new RegExp(search.trim(), 'i');
        filter.$or = [
          { title: regex },
          { city: regex },
          { locality: regex },
          { fullAddress: regex },
        ];
      }

      if (city && city !== 'All Cities' && city.trim()) {
        filter.city = new RegExp(`^${city.trim()}$`, 'i');
      }

      if (propertyType && propertyType !== 'All Types' && propertyType.trim()) {
        filter.propertyType = propertyType.trim();
      }

      if (bhk && bhk !== 'All BHK' && bhk !== '') {
        const bhkNum = parseInt(bhk, 10);
        if (bhkNum >= 4) {
          filter.bhk = { $gte: 4 };
        } else {
          filter.bhk = bhkNum;
        }
      }

      if (minRent || maxRent) {
        filter.rentMonthly = {};
        if (minRent) filter.rentMonthly.$gte = parseFloat(minRent);
        if (maxRent) filter.rentMonthly.$lte = parseFloat(maxRent);
      }

      let sortOption = { featured: -1, createdAt: -1 };
      if (sort === 'rent_asc') sortOption = { rentMonthly: 1 };
      if (sort === 'rent_desc') sortOption = { rentMonthly: -1 };
      if (sort === 'area_desc') sortOption = { areaSqFt: -1 };

      properties = await Property.find(filter).sort(sortOption).lean();

      // If DB is empty, fallback to filtered in-memory
      if (!properties.length && !Object.keys(req.query).length) {
        properties = sampleProperties;
      }
    } else {
      properties = filterInMemory(req.query);
    }

    // Get list of all cities for dropdown
    const allCities = Array.from(new Set(sampleProperties.map(p => p.city))).sort();

    res.render('pages/properties', {
      title: 'Explore Rental Properties - Nestify',
      properties,
      query: req.query,
      allCities,
      totalCount: properties.length,
      mongoStatus,
      activeNav: 'properties',
    });
  } catch (error) {
    console.error('Error fetching properties:', error);
    const properties = filterInMemory(req.query);
    const allCities = Array.from(new Set(sampleProperties.map(p => p.city))).sort();
    res.render('pages/properties', {
      title: 'Explore Rental Properties - Nestify',
      properties,
      query: req.query,
      allCities,
      totalCount: properties.length,
      mongoStatus: { connected: false, status: 'Demo Fallback Mode' },
      activeNav: 'properties',
    });
  }
};

export const getPropertyById = async (req, res) => {
  try {
    const { id } = req.params;
    const mongoStatus = getMongoStatus();
    let property = null;

    if (mongoStatus.connected) {
      if (id.match(/^[0-9a-fA-F]{24}$/)) {
        property = await Property.findById(id).lean();
      }
      if (!property) {
        property = await Property.findOne({ $or: [{ slug: id }, { id }] }).lean();
      }
    }

    // Check in-memory if not found in Mongo
    if (!property) {
      property = sampleProperties.find(p => p.id === id || p.slug === id || p._id === id);
    }

    if (!property) {
      return res.status(404).render('pages/404', {
        title: 'Property Not Found - Nestify',
        message: 'The requested rental property is either unlisted or unavailable.',
        activeNav: '',
      });
    }

    // Similar properties in the same city or similar type
    const similar = sampleProperties
      .filter(p => (p.id !== property.id && p.city === property.city) || (p.id !== property.id && p.bhk === property.bhk))
      .slice(0, 3);

    res.render('pages/property-details', {
      title: `${property.title} | Nestify`,
      property,
      similar,
      mongoStatus,
      activeNav: 'properties',
    });
  } catch (error) {
    console.error('Property details error:', error);
    res.status(500).render('pages/404', {
      title: 'Property Lookup Error',
      message: 'Could not load property details.',
      activeNav: '',
    });
  }
};

export const submitInquiry = async (req, res) => {
  const { propertyId, propertyTitle, propertyCity, name, email, phone, preferredDate, message } = req.body;

  if (!name || !email || !phone || !message) {
    req.session.flash = {
      type: 'error',
      message: 'Please fill in all required fields (Name, Email, Phone, and Message).',
    };
    return res.redirect(`/properties/${propertyId}`);
  }

  const mongoStatus = getMongoStatus();

  try {
    if (mongoStatus.connected) {
      await Inquiry.create({
        propertyId,
        propertyTitle: propertyTitle || 'Rental Property',
        propertyCity: propertyCity || 'India',
        name,
        email,
        phone,
        preferredDate,
        message,
      });
    } else {
      demoInquiries.unshift({
        id: `inq-${Date.now()}`,
        propertyId,
        propertyTitle,
        propertyCity,
        name,
        email,
        phone,
        preferredDate,
        message,
        createdAt: new Date(),
      });
    }

    req.session.flash = {
      type: 'success',
      message: `Thank you, ${name}! Your visit enquiry has been submitted. The owner/agent will contact you within 4 business hours.`,
    };

    res.redirect(`/properties/${propertyId}`);
  } catch (error) {
    console.error('Inquiry error:', error);
    req.session.flash = {
      type: 'error',
      message: 'Unable to submit enquiry. Please try again.',
    };
    res.redirect(`/properties/${propertyId}`);
  }
};

export const getFavorites = (req, res) => {
  const userFavorites = req.session.favorites || [];
  const properties = sampleProperties.filter(p => userFavorites.includes(p.id) || userFavorites.includes(p.slug));

  res.render('pages/favorites', {
    title: 'My Saved Favourites - Nestify',
    properties,
    totalCount: properties.length,
    activeNav: 'favorites',
  });
};

export const toggleFavorite = (req, res) => {
  const { id } = req.body;
  if (!req.session.favorites) {
    req.session.favorites = [];
  }

  const index = req.session.favorites.indexOf(id);
  let isFavorite = false;

  if (index > -1) {
    req.session.favorites.splice(index, 1);
    isFavorite = false;
  } else {
    req.session.favorites.push(id);
    isFavorite = true;
  }

  if (req.xhr || req.headers.accept?.indexOf('json') > -1) {
    return res.json({
      success: true,
      isFavorite,
      count: req.session.favorites.length,
    });
  }

  res.redirect(req.get('referer') || '/properties');
};
