# TripAI Frontend-Backend Integration Deployment Checklist

## ✅ Pre-Deployment Checklist

### Backend Requirements
- [ ] Spring Boot backend is running on port 8081 (or configured port)
- [ ] PostgreSQL database with pgvector extension is configured
- [ ] All required environment variables are set in backend
- [ ] CORS is configured for your frontend domain
- [ ] Google OAuth is configured in Google Cloud Console
- [ ] Gemini API key is configured
- [ ] Serper API key is configured
- [ ] External services (CLIP embedding, photobook) are available

### Frontend Configuration
- [ ] `.env.local` file is created from `.env.example`
- [ ] `NEXT_PUBLIC_API_URL` points to your backend
- [ ] `NEXT_PUBLIC_GOOGLE_CLIENT_ID` is configured
- [ ] All dependencies are installed (`npm install`)
- [ ] TypeScript compilation passes (`npm run check:types`)
- [ ] No linting errors (`npm run lint`)

### Integration Testing
- [ ] Backend health check responds (`curl http://localhost:8081/api/health`)
- [ ] Google OAuth flow works end-to-end
- [ ] JWT tokens are properly generated and stored
- [ ] Travel agent chat functionality works
- [ ] Image upload and search work
- [ ] Photobook generation works
- [ ] All API endpoints return expected responses

## 🚀 Deployment Steps

### 1. Backend Deployment
```bash
# Ensure backend is deployed and accessible
curl -f https://your-backend-domain.com/api/health
```

### 2. Frontend Environment Configuration
```bash
# Update .env.local for production
NEXT_PUBLIC_API_URL=https://your-backend-domain.com
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-production-google-client-id
```

### 3. Build and Deploy Frontend
```bash
# Build the application
npm run build

# Deploy to your hosting platform (Vercel, Netlify, etc.)
# Make sure to set environment variables in your hosting platform
```

### 4. Post-Deployment Verification
- [ ] Frontend loads without errors
- [ ] Backend connectivity check passes
- [ ] Google OAuth works in production
- [ ] All API calls return expected responses
- [ ] Error handling works properly
- [ ] Performance is acceptable

## 🔧 Environment Variables Reference

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:8081
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id
```

### Backend (application.properties or environment)
```properties
PORT=8081
SPRING_DATASOURCE_URL=jdbc:postgresql://your-postgres-host/database
SPRING_DATASOURCE_USERNAME=your-username
SPRING_DATASOURCE_PASSWORD=your-password
GEMINI_API_KEY=your-gemini-api-key
SERPER_API_KEY=your-serper-api-key
PHOTOBOOK_SERVICE_URL=http://localhost:8080
EMBEDDING_SERVICE_URL=http://localhost:8080
GOOGLE_CLIENT_ID=your-google-client-id
```

## 🚨 Troubleshooting

### Common Issues

1. **CORS Errors**
   - Check backend CORS configuration
   - Verify frontend domain is allowed
   - Check browser developer tools for exact error

2. **Authentication Failures**
   - Verify Google Client ID matches between frontend and backend
   - Check Google OAuth configuration in Google Cloud Console
   - Ensure JWT tokens are being generated properly

3. **Backend Connection Issues**
   - Verify `NEXT_PUBLIC_API_URL` is correct
   - Check backend is running and accessible
   - Test backend endpoints directly with curl

4. **Environment Variable Issues**
   - Ensure all required variables are set
   - Check variable names (especially NEXT_PUBLIC_ prefix)
   - Restart development server after changes

### Debug Commands
```bash
# Check backend health
curl -f http://localhost:8081/api/health

# Check backend connectivity from frontend
npm run check:backend

# Check TypeScript compilation
npm run check:types

# View backend logs (Spring Boot)
# Check your backend logging configuration

# Test Google OAuth configuration
# Visit https://console.cloud.google.com/apis/credentials
```

## 📊 Monitoring and Maintenance

### Health Checks
- Set up monitoring for backend endpoints
- Monitor frontend error rates
- Track authentication success rates
- Monitor API response times

### Regular Maintenance
- Update dependencies regularly
- Review and rotate API keys
- Monitor database performance
- Update documentation as needed

### Performance Optimization
- Implement caching strategies
- Optimize image loading
- Use CDN for static assets
- Monitor bundle size

## 📞 Support

### Development Team Contacts
- Backend Team: [contact info]
- Frontend Team: [contact info]
- DevOps Team: [contact info]

### Documentation Links
- [Backend API Documentation](http://localhost:8081/swagger-ui.html)
- [Frontend Integration Guide](./INTEGRATION_GUIDE.md)
- [Backend README](./Backend_README.md)

### Issue Reporting
- Create issues in the project repository
- Include error logs and reproduction steps
- Tag appropriate team members

---

**Last Updated:** [Current Date]
**Version:** 1.0.0
